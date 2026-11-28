import { Auth, User } from 'firebase/auth';
/** Signs in with the shared killerkc12.in session if there is one. Returns the user or null. */
export declare function ssoSignIn(auth: Auth): Promise<User | null>;
/** Sends the visitor to the shared login page and back here afterwards (for sign-in buttons). */
export declare function goToLogin(): void;
/**
 * Automatic redirect for signed-out visitors. Returns false instead of redirecting if we
 * already sent them to the login page in the last minute and they came back without a
 * session, so a broken cookie can't cause an endless redirect loop.
 */
export declare function redirectToLogin(): boolean;
/** Logs out of every killerkc12.in app (guests only log out here). */
export declare function ssoSignOut(auth: Auth): Promise<void>;
