import React, { useState } from 'react';
import Header from './components/layout/Header';
import Tabs from './components/layout/Tabs';
import ScannerView from './views/ScannerView';
import GalleryView from './views/GalleryView';
import ReportsView from './views/ReportsView';
import { useOnlineStatus } from './hooks/useOnlineStatus';

export type Tab = 'scanner' | 'gallery' | 'reports';

export default function App(): React.ReactElement {
  const [activeTab, setActiveTab] = useState<Tab>('scanner');
  const isOnline = useOnlineStatus();

  const renderContent = () => {
    if (!isOnline && (activeTab === 'scanner' || activeTab === 'reports')) {
        setActiveTab('gallery');
    }
    
    switch (activeTab) {
      case 'scanner':
        return isOnline ? <ScannerView setActiveTab={setActiveTab} /> : <OfflineView componentName="Scanner"/>;
      case 'gallery':
        return <GalleryView setActiveTab={setActiveTab} />;
      case 'reports':
        return isOnline ? <ReportsView /> : <OfflineView componentName="Reports"/>;
      default:
        return isOnline ? <ScannerView setActiveTab={setActiveTab} />: <OfflineView componentName="Scanner"/>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 flex flex-col font-sans">
      <Header />
      <main className="flex-grow container mx-auto p-4 pb-24">
        {renderContent()}
      </main>
      <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

const OfflineView = ({componentName}: {componentName: string}) => {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center">
            <h2 className="text-2xl font-bold mb-4">You are offline</h2>
            <p className="text-lg">The {componentName} is not available offline. Please connect to the internet to use this feature.</p>
        </div>
    )
}