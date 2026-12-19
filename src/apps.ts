// The killerkc12.in family: one list for the hub page, the app switcher, the family bar and
// the footer. Codes and colours match the hub's line map (killerkc12/killerkc12.in app.js).

export type AppId = 'portfolio' | 'masterytech' | 'fintrack' | 'taskboard' | 'pickshelf' | 'carcost' | 'fittrack';

export interface FamilyApp {
  id: AppId;
  code: string;
  name: string;
  text: string;
  url: string;
  color: string;
}

export const APPS: FamilyApp[] = [
  { id: 'portfolio', code: 'PF', name: 'Portfolio', text: 'My work and projects', url: 'https://portfolio.killerkc12.in/', color: '#ff6f59' },
  { id: 'masterytech', code: 'MT', name: 'MasteryTech', text: 'System design, DBA, DSA', url: 'https://masterytech.killerkc12.in/', color: '#7cc4ff' },
  { id: 'fintrack', code: 'FT', name: 'FinTrack Pro', text: 'Money, cards and loans', url: 'https://fintrackpro.killerkc12.in/', color: '#8ad66d' },
  { id: 'taskboard', code: 'TB', name: 'TaskBoard', text: 'Lists and tasks', url: 'https://taskboard.killerkc12.in/', color: '#c9a2ff' },
  { id: 'pickshelf', code: 'PS', name: 'PickShelf', text: 'Products I recommend', url: 'https://pickshelf.killerkc12.in/', color: '#ffd23f' },
  { id: 'carcost', code: 'CC', name: 'CarCost', text: 'EV vs petrol vs CNG costs', url: 'https://cars.killerkc12.in/', color: '#3dd6c6' },
  { id: 'fittrack', code: 'KS', name: 'Kasrat', text: 'Gym log & workout summary', url: 'https://kasrat.killerkc12.in/', color: '#ffa94d' }, // formerly FitTrack; id kept
];

export const HUB_URL = 'https://killerkc12.in/';

/** Family colours, same as the hub page */
export const KC = {
  green: '#00463c',
  lime: '#e6f5c8',
  coral: '#ff6f59',
  ink: '#0f1f1b',
  soft: '#4f625d',
  line: '#e3ebe7',
  tint: '#f2f8f4',
  night: '#0d1513',
  nightCard: '#14201d',
  nightText: '#eaf2ee',
  nightSoft: '#a6b8b2',
};
