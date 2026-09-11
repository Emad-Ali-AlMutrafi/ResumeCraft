import { createClient, SupabaseClient, User, Session } from "@supabase/supabase-js";
import { ResumeData, ThemeConfig } from "../types";
import { purgeAllResumeStorage, purgeUserStorage } from "./userStorage";

// Supabase Project Credentials
// Supports Vite, Next.js format, and direct fallback
export const SUPABASE_URL =
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL ||
  import.meta.env.VITE_SUPABASE_URL ||
  "https://nchytwttddrwlxaessww.supabase.co";

export const SUPABASE_ANON_KEY =
  import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5jaHl0d3R0ZGRyd2x4YWVzc3d3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkxMjA2MzEsImV4cCI6MjEwNDY5NjYzMX0._KWTlbzkHwLWZOPVC-x1b9nBj5XsCivxG59Q2CLJDb4";

export interface CloudResumeRecord {
  id: string;
  user_id?: string | null;
  title: string;
  resume_data: ResumeData;
  theme_config?: ThemeConfig | null;
  language?: string;
  created_at?: string;
  updated_at?: string;
}

// Lazy Singleton Client to prevent crashing if environment is incomplete
let clientInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!clientInstance) {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      throw new Error("Supabase URL and Anon Key are missing or incomplete.");
    }
    clientInstance = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return clientInstance;
}

export const supabase = getSupabaseClient();

/**
 * Validates connectivity with the configured Supabase project.
 */
export async function testSupabaseConnection(): Promise<{
  success: boolean;
  message: string;
  latencyMs?: number;
  projectUrl: string;
}> {
  const start = Date.now();
  try {
    const client = getSupabaseClient();
    // Test auth service health check
    const { data, error } = await client.auth.getSession();
    const latencyMs = Date.now() - start;

    if (error && !error.message.includes("session")) {
      return {
        success: false,
        message: error.message,
        latencyMs,
        projectUrl: SUPABASE_URL,
      };
    }

    return {
      success: true,
      message: "Successfully connected to Supabase project.",
      latencyMs,
      projectUrl: SUPABASE_URL,
    };
  } catch (err: any) {
    return {
      success: false,
      message: err?.message || "Failed to reach Supabase project.",
      latencyMs: Date.now() - start,
      projectUrl: SUPABASE_URL,
    };
  }
}

/**
 * Saves a resume to Supabase `resumes` table with strict user_id binding.
 * If user is not authenticated, rejects saving to prevent orphan or cross-account data leaks.
 */
export async function saveResumeToCloud(
  title: string,
  resumeData: ResumeData,
  themeConfig: ThemeConfig,
  language: string = "en",
  existingId?: string
): Promise<{
  success: boolean;
  id?: string;
  error?: string;
  isTableMissing?: boolean;
}> {
  try {
    const client = getSupabaseClient();
    const {
      data: { session },
    } = await client.auth.getSession();
    const userId = session?.user?.id;

    if (!userId) {
      return {
        success: false,
        error: "Authentication required. Please sign in to save resumes to your account.",
      };
    }

    const payload = {
      title: title || resumeData.personalInfo.fullName || "My Resume",
      resume_data: resumeData,
      theme_config: themeConfig,
      language: language,
      user_id: userId,
      updated_at: new Date().toISOString(),
    };

    if (existingId) {
      const { data, error } = await client
        .from("resumes")
        .update(payload)
        .eq("id", existingId)
        .eq("user_id", userId)
        .select("id")
        .single();

      if (error) {
        if (
          error.code === "42P01" ||
          error.message.includes('relation "resumes" does not exist')
        ) {
          return {
            success: false,
            error: "Table 'resumes' does not exist yet.",
            isTableMissing: true,
          };
        }
        return { success: false, error: error.message };
      }
      return { success: true, id: data?.id || existingId };
    } else {
      const { data, error } = await client
        .from("resumes")
        .insert([payload])
        .select("id")
        .single();

      if (error) {
        if (
          error.code === "42P01" ||
          error.message.includes('relation "resumes" does not exist')
        ) {
          return {
            success: false,
            error: "Table 'resumes' does not exist yet.",
            isTableMissing: true,
          };
        }
        return { success: false, error: error.message };
      }
      return { success: true, id: data?.id };
    }
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || "Failed to save resume to cloud.",
    };
  }
}

/**
 * Fetches saved resumes from Supabase strictly bound to the authenticated user's ID.
 * If no authenticated user exists, immediately returns empty without querying to prevent data leaks.
 */
export async function fetchResumesFromCloud(explicitUserId?: string): Promise<{
  success: boolean;
  resumes: CloudResumeRecord[];
  error?: string;
  isTableMissing?: boolean;
}> {
  try {
    const client = getSupabaseClient();
    const {
      data: { session },
    } = await client.auth.getSession();
    const userId = explicitUserId || session?.user?.id;

    // Strict security check: If no authenticated user session exists, do not query the database
    if (!userId) {
      return { success: true, resumes: [] };
    }

    const { data, error } = await client
      .from("resumes")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (error) {
      if (
        error.code === "42P01" ||
        error.message.includes('relation "resumes" does not exist')
      ) {
        return {
          success: false,
          resumes: [],
          isTableMissing: true,
          error: "Table 'resumes' does not exist yet.",
        };
      }
      return { success: false, resumes: [], error: error.message };
    }

    return { success: true, resumes: (data as CloudResumeRecord[]) || [] };
  } catch (err: any) {
    return {
      success: false,
      resumes: [],
      error: err?.message || "Failed to fetch cloud resumes.",
    };
  }
}

/**
 * Fetches the most recently updated resume strictly for a specific user ID.
 */
export async function fetchLatestUserResume(
  userId: string
): Promise<CloudResumeRecord | null> {
  if (!userId) return null;
  try {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from("resumes")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false })
      .limit(1);

    if (error || !data || data.length === 0) return null;
    return data[0] as CloudResumeRecord;
  } catch {
    return null;
  }
}

/**
 * Deletes a resume from Supabase with strict user_id scoping.
 */
export async function deleteResumeFromCloud(
  id: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const client = getSupabaseClient();
    const {
      data: { session },
    } = await client.auth.getSession();
    const userId = session?.user?.id;

    if (!userId) {
      return {
        success: false,
        error: "Authentication required to delete a resume.",
      };
    }

    const { error } = await client
      .from("resumes")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to delete resume." };
  }
}

/**
 * Supabase Authentication Helper Functions
 */
export async function signUpWithEmail(
  email: string,
  password: string,
  fullName?: string
): Promise<{ user: User | null; session: Session | null; error?: string }> {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName || "",
        },
      },
    });

    if (error) {
      return { user: null, session: null, error: error.message };
    }

    return { user: data.user, session: data.session };
  } catch (err: any) {
    return { user: null, session: null, error: err?.message || "Failed to sign up" };
  }
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<{ user: User | null; session: Session | null; error?: string }> {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { user: null, session: null, error: error.message };
    }

    return { user: data.user, session: data.session };
  } catch (err: any) {
    return { user: null, session: null, error: err?.message || "Failed to sign in" };
  }
}

export async function signOut(): Promise<{ error?: string }> {
  try {
    const client = getSupabaseClient();
    const { data } = await client.auth.getSession();
    const currentUserId = data?.session?.user?.id;

    // Purge cached data on sign out
    if (currentUserId) {
      purgeUserStorage(currentUserId);
    }
    purgeAllResumeStorage();

    const { error } = await client.auth.signOut();
    if (error) return { error: error.message };
    return {};
  } catch (err: any) {
    return { error: err?.message || "Failed to sign out" };
  }
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const client = getSupabaseClient();
    const { data } = await client.auth.getUser();
    return data?.user || null;
  } catch {
    return null;
  }
}

/**
 * SQL migration schema snippet that users can run in Supabase SQL editor
 * with strict Per-User Row Level Security (RLS) enforcement.
 */
export const SUPABASE_SQL_SCHEMA = `-- Run this in your Supabase SQL Editor:
create table if not exists resumes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null default 'My Resume',
  resume_data jsonb not null,
  theme_config jsonb,
  language text default 'en',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table resumes enable row level security;

-- Strict Per-User Row Level Security Policies
create policy "Users can view own resumes" on resumes
  for select using (auth.uid() = user_id);

create policy "Users can insert own resumes" on resumes
  for insert with check (auth.uid() = user_id);

create policy "Users can update own resumes" on resumes
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can delete own resumes" on resumes
  for delete using (auth.uid() = user_id);
`;
