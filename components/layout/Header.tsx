import React from 'react';
import { useThemeContext } from '../../context/ThemeContext';
import { SunIcon, MoonIcon, GithubIcon } from '../icons';

const Header: React.FC = () => {
    const { theme, toggleTheme } = useThemeContext();

    return (
        <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-md w-full p-4 flex justify-between items-center sticky top-0 z-20">
            <h1 className="text-xl md:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-cyan-500 dark:from-purple-400 dark:to-cyan-400">
                Smart Receipt Analyzer
            </h1>
            <div className="flex items-center gap-4">
                 <a href="https://github.com/google/generative-ai-docs/tree/main/demos/palm/web/image-analyzer-react" target="_blank" rel="noopener noreferrer" className="text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white transition-colors">
                    <GithubIcon className="w-6 h-6" />
                </a>
                <button
                    onClick={toggleTheme}
                    className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                    aria-label="Toggle theme"
                >
                    {theme === 'light' ? <MoonIcon className="w-6 h-6" /> : <SunIcon className="w-6 h-6" />}
                </button>
            </div>
        </header>
    );
};

export default Header;