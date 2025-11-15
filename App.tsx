import React, { useState } from 'react';
import Header from './components/layout/Header';
import Tabs from './components/layout/Tabs';
import ScannerView from './views/ScannerView';
import GalleryView from './views/GalleryView';
import ReportsView from './views/ReportsView';

export type Tab = 'scanner' | 'gallery' | 'reports';

export default function App(): React.ReactElement {
  const [activeTab, setActiveTab] = useState<Tab>('scanner');

  const renderContent = () => {
    switch (activeTab) {
      case 'scanner':
        return <ScannerView setActiveTab={setActiveTab} />;
      case 'gallery':
        return <GalleryView setActiveTab={setActiveTab} />;
      case 'reports':
        return <ReportsView />;
      default:
        return <ScannerView setActiveTab={setActiveTab} />;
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