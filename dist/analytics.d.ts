/**
 * Starts analytics for one site. No cookies (state lives in localStorage), anonymous visitors
 * don't create person profiles, page text is masked in autocaptured clicks, and session
 * recording is off (these apps show private data such as money and tasks).
 */
export declare function initAnalytics(site: string): void;
/** Links this visitor to a signed-in account (user ID only, no email or name). */
export declare function identifyUser(uid: string): void;
/** Forgets the signed-in account on this device, e.g. on sign-out. */
export declare function resetAnalytics(): void;
