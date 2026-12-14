export type AppId = 'portfolio' | 'masterytech' | 'fintrack' | 'taskboard' | 'pickshelf' | 'carcost' | 'fittrack';
export interface FamilyApp {
    id: AppId;
    code: string;
    name: string;
    text: string;
    url: string;
    color: string;
}
export declare const APPS: FamilyApp[];
export declare const HUB_URL = "https://killerkc12.in/";
/** Family colours, same as the hub page */
export declare const KC: {
    green: string;
    lime: string;
    coral: string;
    ink: string;
    soft: string;
    line: string;
    tint: string;
    night: string;
    nightCard: string;
    nightText: string;
    nightSoft: string;
};
