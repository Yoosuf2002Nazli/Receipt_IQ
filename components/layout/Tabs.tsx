import React from 'react';
import { Tab } from '../../App';
import { DocumentScannerIcon, PhotoIcon, ChartBarIcon } from '../icons';

interface TabsProps {
    activeTab: Tab;
    setActiveTab: (tab: Tab) => void;
}

const TabButton: React.FC<{
    label: string;
    icon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors duration-200 ${
            isActive ? 'text-cyan-500 dark:text-cyan-400' : 'text-gray-500 dark:text-gray-400 hover:text-cyan-500 dark:hover:text-cyan-400'
        }`}
    >
        {icon}
        <span className="text-xs font-medium mt-1">{label}</span>
    </button>
);


const Tabs: React.FC<TabsProps> = ({ activeTab, setActiveTab }) => {
    return (
        <div className="fixed bottom-0 left-0 right-0 h-16 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-t border-gray-200 dark:border-gray-700 shadow-lg z-20">
            <div className="flex justify-around items-center h-full max-w-lg mx-auto">
                <TabButton
                    label="Scanner"
                    icon={<DocumentScannerIcon className="w-6 h-6" />}
                    isActive={activeTab === 'scanner'}
                    onClick={() => setActiveTab('scanner')}
                />
                <TabButton
                    label="Gallery"
                    icon={<PhotoIcon className="w-6 h-6" />}
                    isActive={activeTab === 'gallery'}
                    onClick={() => setActiveTab('gallery')}
                />
                <TabButton
                    label="Analytics"
                    icon={<ChartBarIcon className="w-6 h-6" />}
                    isActive={activeTab === 'reports'}
                    onClick={() => setActiveTab('reports')}
                />
            </div>
        </div>
    );
};

export default Tabs;