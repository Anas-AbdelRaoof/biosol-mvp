import React, { useState } from 'react';
import LandingPage from './components/landing/LandingPage';
import RightSidebar from './components/workspace/RightSidebar';
import Canvas from './components/workspace/Canvas';
import LeftSidebar from './components/workspace/LeftSidebar';

function App() {
  const [currentStep, setCurrentStep] = useState('landing'); // 'landing' | 'workspace'
  const [uploadedFileData, setUploadedFileData] = useState(null);

  const handleContinueToWorkspace = (fileData) => {
    setUploadedFileData(fileData);
    setCurrentStep('workspace');
  };

  if (currentStep === 'landing') {
    return <LandingPage onContinue={handleContinueToWorkspace} />;
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      <RightSidebar />
      <div className="flex-1 flex flex-col relative">
        <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between shadow-xs z-10">
          <div className="flex items-center space-x-3">
            <h1 className="text-xl font-extrabold tracking-tight flex items-center">
              <span className="text-red-600">Bio</span>
              <span className="text-green-600">sol</span>
              <span className="ml-1.5 text-gray-800">Workspace</span>
            </h1>
            <span className="text-xs bg-red-50 text-red-700 font-medium px-2.5 py-1 rounded-full border border-red-200">
              MVP Mode
            </span>
          </div>
          <button
            onClick={() => setCurrentStep('landing')}
            className="text-xs font-semibold text-gray-600 hover:text-red-600 transition-colors"
          >
            ← Back to Upload
          </button>
        </header>
        <div className="flex-1 flex overflow-hidden">
          <div className="w-80 bg-white border-r border-gray-200 flex flex-col z-10">
            <LeftSidebar />
          </div>
          <div className="flex-1 relative">
            <Canvas />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
