export interface UpdateToastOptions {
    /** Text before the button. Default 'A new version is available.' */
    message?: string;
    /** Button label. Default 'Update'. */
    action?: string;
    /** Distance from the bottom of the screen, e.g. '76px' to sit above a 64px tab bar. Default '16px'. The safe area is added on top. */
    bottom?: string;
    /** Button colour (the app's accent). Default '#2684fc'. */
    accent?: string;
    /** Button text colour. Default '#fff'. */
    accentText?: string;
}
/** Shows a bottom notice with an update button. `onReload` should activate the new version. */
export declare function showUpdateToast(onReload: () => void, options?: string | UpdateToastOptions): void;
