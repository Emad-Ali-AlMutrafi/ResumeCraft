import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { User, Session } from "@supabase/supabase-js";
import {
  getSupabaseClient,
  signInWithEmail,
  signUpWithEmail,
  signOut as supabaseSignOut,
} from "../lib/supabase";
import { purgeAllResumeStorage, purgeUserStorage } from "../lib/userStorage";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (
    email: string,
    password: string,
    fullName?: string
  ) => Promise<{ error?: string; message?: string }>;
  signOut: () => Promise<void>;
  isAuthModalOpen: boolean;
  authModalMode: "signin" | "signup";
  openAuthModal: (mode?: "signin" | "signup") => void;
  closeAuthModal: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<"signin" | "signup">("signin");
  const currentUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    let mounted = true;

    try {
      const client = getSupabaseClient();

      // Check active sessions and sets the user
      client.auth
        .getSession()
        .then(({ data: { session } }) => {
          if (mounted) {
            const initialUserId = session?.user?.id ?? null;
            currentUserIdRef.current = initialUserId;
            setSession(session);
            setUser(session?.user ?? null);
            setIsLoading(false);
          }
        })
        .catch(() => {
          if (mounted) setIsLoading(false);
        });

      // Listen for changes on auth state (signed in, signed out, switched accounts, etc.)
      const {
        data: { subscription },
      } = client.auth.onAuthStateChange((_event, session) => {
        const newUserId = session?.user?.id ?? null;
        const prevUserId = currentUserIdRef.current;

        // Detect account switch or sign out: strictly wipe any cached residue
        if (prevUserId && prevUserId !== newUserId) {
          purgeUserStorage(prevUserId);
          purgeAllResumeStorage();
        } else if (!newUserId) {
          purgeAllResumeStorage();
        }

        currentUserIdRef.current = newUserId;

        if (mounted) {
          setSession(session);
          setUser(session?.user ?? null);
          setIsLoading(false);
        }
      });

      return () => {
        mounted = false;
        subscription.unsubscribe();
      };
    } catch {
      setIsLoading(false);
    }
  }, []);

  const signIn = async (email: string, password: string) => {
    const res = await signInWithEmail(email, password);
    if (res.error) {
      return { error: res.error };
    }
    setUser(res.user);
    setSession(res.session);
    return {};
  };

  const signUp = async (email: string, password: string, fullName?: string) => {
    const res = await signUpWithEmail(email, password, fullName);
    if (res.error) {
      return { error: res.error };
    }
    if (res.session) {
      setUser(res.user);
      setSession(res.session);
    }
    return {
      message: res.session
        ? "Account created successfully!"
        : "Verification email sent. Please check your inbox.",
    };
  };

  const signOut = async () => {
    try {
      if (user?.id) {
        purgeUserStorage(user.id);
      }
      purgeAllResumeStorage();
      await supabaseSignOut();
    } finally {
      setUser(null);
      setSession(null);
    }
  };

  const openAuthModal = (mode: "signin" | "signup" = "signin") => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        signIn,
        signUp,
        signOut,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
