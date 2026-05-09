import { useEffect, useState } from 'react';
import useLocalStorage from './useLocalStorage';

export const useTheme = () => {
    const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('theme', 'dark');

    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove(theme === 'dark' ? 'light' : 'dark');
        root.classList.add(theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(theme === 'light' ? 'dark' : 'light');
    };

    return { theme, toggleTheme };
};