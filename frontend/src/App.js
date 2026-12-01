import React from 'react';

function App() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-xl mx-auto space-y-4">
        <h1 className="text-4xl font-extrabold text-red-600 tracking-tight">Biosol</h1>
        <p className="text-lg text-gray-700 font-medium">
          Drag-and-drop tool for biologists to analyze their genetic data in hours instead of weeks.
        </p>
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          MVP / Beta Version - Frontend Boilerplate Ready
        </div>
      </div>
    </div>
  );
}

export default App;
