
import React, { useState } from 'react';
import ScenarioVisualizer from './components/ScenarioVisualizer';
import ImageStudio from './components/ImageStudio';
import Chatbot from './components/Chatbot';
import { FilmIcon } from './components/icons/FilmIcon';
import { ImageIcon } from './components/icons/ImageIcon';
import { MessageSquareIcon } from './components/icons/MessageSquareIcon';
import { SparklesIcon } from './components/icons/SparklesIcon';

type Tab = 'visualizer' | 'studio' | 'chat';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('visualizer');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'visualizer':
        return <ScenarioVisualizer />;
      case 'studio':
        return <ImageStudio />;
      case 'chat':
        return <Chatbot />;
      default:
        return null;
    }
  };

  const TabButton: React.FC<{ tab: Tab, label: string, children: React.ReactNode }> = ({ tab, label, children }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-all duration-200 ${
        activeTab === tab 
          ? 'bg-blue-600 text-white' 
          : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
      }`}
    >
      {children}
      <span className="mt-1 sm:mt-0">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans flex flex-col">
      <header className="bg-gray-800/50 backdrop-blur-sm shadow-lg sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <SparklesIcon className="w-8 h-8 text-blue-400" />
            <h1 className="text-xl md:text-2xl font-bold tracking-tight">Gemini Creative Suite</h1>
          </div>
        </div>
      </header>
      
      <main className="flex-grow container mx-auto p-4 md:p-6 lg:p-8 flex flex-col">
        <div className="bg-gray-800 rounded-lg shadow-2xl flex flex-col flex-grow">
          <nav className="flex rounded-t-lg overflow-hidden border-b border-gray-700">
            {/* FIX: The TabButton component was causing a TypeScript error because the 'children' prop was not being correctly inferred. Although the syntax was correct for passing children, explicitly passing them as a prop or, more cleanly, defining TabButton as a React.FC ensures proper type inference. The fix below passes the icon components as children to the properly typed TabButton. */}
            <TabButton tab="visualizer" label="Scenario Visualizer"><FilmIcon className="w-5 h-5" /></TabButton>
            <TabButton tab="studio" label="Image Studio"><ImageIcon className="w-5 h-5" /></TabButton>
            <TabButton tab="chat" label="Chatbot"><MessageSquareIcon className="w-5 h-5" /></TabButton>
          </nav>
          <div className="flex-grow p-4 sm:p-6">
            {renderTabContent()}
          </div>
        </div>
      </main>

      <footer className="text-center py-4 text-gray-500 text-sm">
        <p>Powered by Google Gemini</p>
      </footer>
    </div>
  );
};

export default App;
