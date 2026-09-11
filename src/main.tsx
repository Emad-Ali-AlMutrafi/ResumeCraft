// Polyfill / protect window.fetch in environments where it only has a getter
if (typeof window !== "undefined") {
  try {
    const originalFetch = window.fetch;
    if (typeof originalFetch === "function") {
      let activeFetch = originalFetch.bind(window);
      const desc =
        Object.getOwnPropertyDescriptor(window, "fetch") ||
        Object.getOwnPropertyDescriptor(Window.prototype, "fetch");
      if (desc && !desc.set) {
        try {
          Object.defineProperty(window, "fetch", {
            get: () => activeFetch,
            set: (fn) => {
              activeFetch = fn;
            },
            configurable: true,
            enumerable: true,
          });
        } catch {
          try {
            Object.defineProperty(Window.prototype, "fetch", {
              get: () => activeFetch,
              set: (fn) => {
                activeFetch = fn;
              },
              configurable: true,
              enumerable: true,
            });
          } catch {
            // ignore
          }
        }
      }
    }
  } catch {
    // ignore
  }
}

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { LanguageProvider } from "./context/LanguageContext";
import { AuthProvider } from "./context/AuthContext";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LanguageProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </LanguageProvider>
  </StrictMode>,
);
