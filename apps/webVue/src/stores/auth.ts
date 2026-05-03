import { client } from "@/lib/orpc";
import {
  clearPersistedSession,
  getStoredSession,
  persistSession,
} from "@/lib/auth-session";
import { computed, ref } from "vue";
import type { AuthSession } from "@repo/contract";

const API_URL = import.meta.env.VITE_API_URL;
const APP_ACCESS_KEY = "quotes-app-access";
const session = ref<AuthSession | null>(getStoredSession());
const hasLocalAccess = ref(sessionStorage.getItem(APP_ACCESS_KEY) === "true");
const isInitializing = ref(false);
const hasInitialized = ref(false);

let restorePromise: Promise<AuthSession | null> | null = null;

const authorImageCache = new Map<string, string | null>();

export function useAuth() {
  const user = computed(() => session.value?.user ?? null);
  const isAuthenticated = computed(
    () => Boolean(session.value?.accessToken) || hasLocalAccess.value,
  );

  async function restoreSession() {
    if (restorePromise) return restorePromise;

    restorePromise = (async () => {
      if (hasInitialized.value) return session.value;

      const storedSession = getStoredSession();
      if (!storedSession?.accessToken) {
        hasInitialized.value = true;
        session.value = null;
        return null;
      }

      isInitializing.value = true;

      try {
        const response = await fetch(`${API_URL}/auth/session`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ accessToken: storedSession.accessToken }),
        });

        if (!response.ok) {
          throw new Error(`Failed to restore session: ${response.status}`);
        }

        const resolvedSession = (await response.json()) as AuthSession;

        persistSession(resolvedSession);
        session.value = resolvedSession;
        return resolvedSession;
      } catch {
        clearSession();
        return null;
      } finally {
        isInitializing.value = false;
        hasInitialized.value = true;
        restorePromise = null;
      }
    })();

    return restorePromise;
  }

  async function startGoogleLogin(redirectPath?: string) {
    const state =
      redirectPath && redirectPath !== "/login" ? redirectPath : "/";
    const params = new URLSearchParams({
      redirectUri: `${window.location.origin}/auth/google/callback`,
      state,
    });

    const response = await fetch(`${API_URL}/auth/google?${params.toString()}`);
    if (!response.ok) {
      throw new Error(`Failed to start Google login: ${response.status}`);
    }

    const data = (await response.json()) as { authorizationUrl: string };

    window.location.assign(data.authorizationUrl);
  }

  async function completeGoogleLogin(code: string) {
    const response = await fetch(`${API_URL}/auth/google/exchange`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        code,
        redirectUri: `${window.location.origin}/auth/google/callback`,
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to complete Google login: ${response.status}`);
    }

    const nextSession = (await response.json()) as AuthSession;

    persistSession(nextSession);
    session.value = nextSession;
    hasInitialized.value = true;
    return nextSession;
  }

  function clearSession() {
    clearPersistedSession();
    sessionStorage.removeItem(APP_ACCESS_KEY);
    session.value = null;
    hasLocalAccess.value = false;
    hasInitialized.value = true;
  }

  function grantAppAccess() {
    sessionStorage.setItem(APP_ACCESS_KEY, "true");
    hasLocalAccess.value = true;
    hasInitialized.value = true;
  }

  function logout() {
    clearSession();
  }

  async function getAuthorImage(authorName: string) {
    if (!authorName) return null;

    if (authorImageCache.has(authorName)) {
      return authorImageCache.get(authorName) ?? null;
    }

    try {
      const response = (await client.user.image({ name: authorName })) as
        | string
        | null;
      authorImageCache.set(authorName, response);
      return response;
    } catch (error) {
      console.error(`Error fetching image for ${authorName}:`, error);
      authorImageCache.set(authorName, null); // Cache null to avoid retrying failed requests
      return null;
    }
  }

  return {
    session,
    user,
    isInitializing,
    isAuthenticated,
    restoreSession,
    startGoogleLogin,
    completeGoogleLogin,
    grantAppAccess,
    logout,
    getAuthorImage,
  };
}
