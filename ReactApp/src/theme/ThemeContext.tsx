import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─────────────────────────────────────────────
// FIREBASE INTEGRATION NOTE:
// When Firebase is ready, replace the AsyncStorage
// read/write in this file with Firestore reads.
// Everything else in the app stays the same.
// Steps:
// 1. Import Firebase Firestore
// 2. Replace loadTheme() to read from:
//    firestore().collection('settings').doc('theme').get()
// 3. Replace saveTheme() to write to:
//    firestore().collection('settings').doc('theme').set({ themeKey })
// ─────────────────────────────────────────────

export type ThemeKey = 'calm' | 'warm' | 'highcontrast';

export interface Theme {
    key: ThemeKey;
    name: string;
    description: string;
    background: string;
    primary: string;
    cardBackground: string;
    text: string;
    subText: string;
    accent: string;
    buttonText: string;
    alertAccent: string;
}

export const THEMES: Record<ThemeKey, Theme> = {
    calm: {
        key: 'calm',
        name: 'Calm',
        description: 'Best for children sensitive to bright or busy visuals',
        background: '#F0FAF7',
        primary: '#7acedc',
        cardBackground: '#E0F5F9',
        text: '#2C3E35',
        subText: '#5A7A72',
        accent: '#3bb150',
        buttonText: '#FFFFFF',
        alertAccent: '#a52228',
    },
    warm: {
        key: 'warm',
        name: 'Warm',
        description: 'Best for children who respond better to warm, cozy tones',
        background: '#FDFBEC',
        primary: '#3bb150',
        cardBackground: '#F0FAF0',
        text: '#2C3A1A',
        subText: '#5A7A42',
        accent: '#f5eb50',
        buttonText: '#FFFFFF',
        alertAccent: '#a52228',
    },
    highcontrast: {
        key: 'highcontrast',
        name: 'High Contrast',
        description: 'Best for children who need strong visual clarity and clear boundaries',
        background: '#FFFFFF',
        primary: '#212962',
        cardBackground: '#EBF0FF',
        text: '#000000',
        subText: '#333333',
        accent: '#f5eb50',
        buttonText: '#FFFFFF',
        alertAccent: '#a52228',
    },
};

const DEFAULT_THEME = THEMES.highcontrast;

interface ThemeContextType {
    theme: Theme;
    setTheme: (key: ThemeKey) => void;
}

const ThemeContext = createContext<ThemeContextType>({
    theme: DEFAULT_THEME,
    setTheme: () => {},
});

export function ThemeProvider({ children }) {
    const [theme, setThemeState] = useState<Theme>(DEFAULT_THEME);

    // Load saved theme on app start
    // FIREBASE NOTE: Replace this with Firestore read when integrating
    useEffect(() => {
        loadTheme();
    }, []);

    async function loadTheme() {
        try {
            const saved = await AsyncStorage.getItem('autipath_theme');
            if (saved && THEMES[saved as ThemeKey]) {
                setThemeState(THEMES[saved as ThemeKey]);
            }
        } catch (e) {
            console.log('Theme load error:', e);
        }
    }

    // FIREBASE NOTE: Replace this with Firestore write when integrating
    async function setTheme(key: ThemeKey) {
        setThemeState(THEMES[key]);
        try {
            await AsyncStorage.setItem('autipath_theme', key);
        } catch (e) {
            console.log('Theme save error:', e);
        }
    }

    return (
        <ThemeContext.Provider value={{ theme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

// Custom hook — every screen uses this to get current theme
export function useTheme() {
    return useContext(ThemeContext);
}