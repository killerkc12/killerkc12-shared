import React from 'react';
import { type AppId, type FamilyApp } from './apps';
/** An app's "stop" on the line map: dark green disc, the app's colour as the ring */
export declare const StopMark: React.FC<{
    app: FamilyApp;
    size?: number;
}>;
/** The KC badge for killerkc12.in itself */
export declare const KcBadge: React.FC<{
    size?: number;
}>;
/** Grid-icon button that opens the app menu. Takes the surrounding text colour. */
export declare const AppSwitcher: React.FC<{
    current: AppId;
}>;
/** Slim green strip for the very top of public pages: KC badge home link + "All apps" menu */
/** `maxWidth` and `gutter` (side padding: px number or any CSS length, e.g. 'max(5vw, 16px)') should match the page's own nav so the edges line up */
export declare const FamilyBar: React.FC<{
    current: AppId;
    maxWidth?: number | string;
    gutter?: number | string;
}>;
/** Dark family footer for public pages. `note` = the app's own line (disclaimer, disclosure...) */
export declare const FamilyFooter: React.FC<{
    note?: React.ReactNode;
    maxWidth?: number | string;
    gutter?: number | string;
}>;
