import React, { useState } from 'react';
import LandingPage from './components/landing/LandingPage';
import RightSidebar from './components/workspace/RightSidebar';
import Canvas from './components/workspace/Canvas';
import LeftSidebar from './components/workspace/LeftSidebar';

export default function App() {
  const [currentStep, setCurrentStep] = useState('landing'); // 'landing' | 'workspace'
  const [uploadedFileData, setUploadedFileData] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [rightSidebarWidth, setRightSidebarWidth] = useState(300);
  const [leftSidebarWidth, setLeftSidebarWidth] = useState(320);

  const handleResizeRight = (e) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = rightSidebarWidth;

    const onMouseMove = (moveEvent) => {
      const delta = moveEvent.clientX - startX;
      const newWidth = Math.max(180, Math.min(500, startWidth + delta));
      setRightSidebarWidth(newWidth);
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleResizeLeft = (e) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = leftSidebarWidth;

    const onMouseMove = (moveEvent) => {
      const delta = moveEvent.clientX - startX;
      const newWidth = Math.max(180, Math.min(500, startWidth + delta));
      setLeftSidebarWidth(newWidth);
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleContinueToWorkspace = (fileData) => {
    setUploadedFileData(fileData);
    setCurrentStep('workspace');
  };

  if (currentStep === 'landing') {
    return <LandingPage onContinue={handleContinueToWorkspace} />;
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      <RightSidebar width={rightSidebarWidth} onResize={handleResizeRight} />
      <div className="flex-1 flex flex-col relative overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between shadow-2xs z-30">
          <div className="flex items-center space-x-3">
            <h1 className="text-xl font-extrabold tracking-tight flex items-center">
              <span className="text-red-600">Bio</span>
              <span className="text-green-600">sol</span>
              <span className="ml-1.5 text-gray-800">Workspace</span>
            </h1>
            <span className="text-xs bg-red-50 text-red-700 font-medium px-2.5 py-1 rounded-full border border-red-200">
              MVP Mode
            </span>
            {uploadedFileData && (
              <span className="text-xs text-gray-500 hidden md:inline">
                • Active File: <strong className="text-gray-700">{uploadedFileData.filename}</strong>
              </span>
            )}
          </div>
          <button
            onClick={() => setCurrentStep('landing')}
            className="text-xs font-semibold text-gray-600 hover:text-red-600 transition-colors cursor-pointer"
          >
            ← Back to Upload
          </button>
        </header>

        <div className="flex-1 flex overflow-hidden">
          <LeftSidebar 
            selectedNode={selectedNode} 
            uploadedFileData={uploadedFileData} 
            width={leftSidebarWidth} 
            onResize={handleResizeLeft} 
          />
          <Canvas onSelectNode={setSelectedNode} uploadedFileData={uploadedFileData} />
        </div>
      </div>
    </div>
  );
}
