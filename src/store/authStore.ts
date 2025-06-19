import { create } from "zustand";
import { AuthUser } from "@/lib/auth";

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  setUser: (user: AuthUser | null) => void;
  setLoading: (loading: boolean) => void;
  updateUser: (user: AuthUser) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => {
  const checkAuth = async () => {
    try {
      const response = await fetch("/api/auth/me", {
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const userData = await response.json();
        set({ user: userData });
      } else {
        set({ user: null });
      }
    } catch (error) {
      console.error("Auth check error:", error);
      set({ user: null });
    } finally {
      set({ isLoading: false });
    }
  };

  return {
    user: null,
    isLoading: true,

    setUser: (user) => set({ user }),
    setLoading: (isLoading) => set({ isLoading }),
    updateUser: (user) => set({ user }),

    login: async (email: string, password: string) => {
      set({ isLoading: true });

      try {
        const response = await fetch("/api/auth/login", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (!response.ok) {
          set({ isLoading: false });
          throw new Error(data.error || "Giriş yapılamadı");
        }

        set({ user: data.user, isLoading: false });

        // Redirect to home page
        window.location.href = "/";
      } catch (error: any) {
        set({ isLoading: false });
        throw error;
      }
    },

    register: async (name: string, email: string, password: string) => {
      set({ isLoading: true });

      try {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name, email, password }),
        });

        const data = await response.json();

        if (!response.ok) {
          set({ isLoading: false });
          throw new Error(data.error || "Kayıt yapılamadı");
        }

        // After successful registration, login the user
        // But don't let login function manage isLoading since we're already handling it
        try {
          const loginResponse = await fetch("/api/auth/login", {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
          });

          const loginData = await loginResponse.json();

          if (loginResponse.ok) {
            set({ user: loginData.user, isLoading: false });
            window.location.href = "/";
          } else {
            set({ isLoading: false });
            throw new Error(
              "Kayıt başarılı ama giriş yapılamadı. Lütfen giriş sayfasından tekrar deneyin."
            );
          }
        } catch (loginError: any) {
          set({ isLoading: false });
          throw new Error(
            "Kayıt başarılı ama giriş yapılamadı. Lütfen giriş sayfasından tekrar deneyin."
          );
        }
      } catch (error: any) {
        set({ isLoading: false });
        throw error;
      }
    },

    logout: async () => {
      try {
        const response = await fetch("/api/auth/logout", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        });

        set({ user: null });

        // Force reload to clear any cached data
        window.location.href = "/login";
      } catch (error) {
        // Even if API fails, clear local state
        set({ user: null });
        window.location.href = "/login";
      }
    },

    checkAuth,
  };
});
