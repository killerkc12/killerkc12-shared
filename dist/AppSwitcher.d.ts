import React from 'react';
export type AppId = 'fintrack' | 'masterytech' | 'taskboard';
export declare const AppSwitcher: React.FC<{
    current: AppId;
}>;
