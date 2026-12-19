/** Clerk publishable key from the build environment. Empty means guest mode (no accounts). */
export const CLERK_KEY: string = (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined) ?? '';
export const AUTH_ENABLED = CLERK_KEY.length > 0;
