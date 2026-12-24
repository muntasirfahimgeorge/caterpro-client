import { createAuthClient } from "better-auth/react";

const serverURL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000";

export const authClient = createAuthClient({
  baseURL: serverURL,
  fetchOptions: {
    credentials: "include",
  },
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
} = authClient;
