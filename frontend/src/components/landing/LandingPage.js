import React, { useState, useRef } from 'react';
import { Upload, FileText, AlertCircle, ArrowRight, CheckCircle2, Database, FolderOpen, ChevronLeft } from 'lucide-react';
import { uploadCsvFile, getSyntheticFiles, loadSyntheticFile } from '../../services/api';

export default function LandingPage({ onContinue }) {
  const [fileDetails, setFileDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [dropdownStep, setDropdownStep] = useState('main'); // 'main', 'csv-options', 'synthetic-list'
  const [syntheticFiles, setSyntheticFiles] = useState([]);
  const [loadingSyntheticFiles, setLoadingSyntheticFiles] = useState(false);
  
  const fileInputRef = useRef(null);

  const handleUploadClick = () => {
    setShowDropdown(!showDropdown);
    setDropdownStep('main');
    setError('');
  };

  const handleSelectCsvOption = async (option) => {
    if (option === 'synthetic') {
      setLoadingSyntheticFiles(true);
      setError('');
      try {
        const res = await getSyntheticFiles();
        setSyntheticFiles(res.files || []);
        setDropdownStep('synthetic-list');
      } catch (err) {
        setError(err.response?.data?.detail || err.message);
      } finally {
        setLoadingSyntheticFiles(false);
      }
    } else if (option === 'computer') {
      setShowDropdown(false);
      setError('');
      if (fileInputRef.current) {
        fileInputRef.current.click();
      }
    }
  };

  const handleSelectSyntheticFile = async (filename) => {
    setShowDropdown(false);
    setError('');
    setLoading(true);
    try {
      const response = await loadSyntheticFile(filename);
      setFileDetails(response);
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
      setFileDetails(null);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setError('');
    setLoading(true);

    try {
      const response = await uploadCsvFile(selectedFile);
      setFileDetails(response);
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
      setFileDetails(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col justify-between p-6 md:p-12">
      {/* Hidden file input for uploading from computer */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".csv"
        className="hidden"
      />

      {/* Header / Title */}
      <header className="max-w-4xl mx-auto w-full text-center space-y-2">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
          <span className="text-red-600">Bio</span>
          <span className="text-green-600">sol</span>
        </h1>
        <p className="text-lg text-gray-700 font-medium">
          Drag-and-drop tool for biologists to analyze their genetic data in hours instead of weeks.
        </p>
        <p className="text-xs text-gray-400">
          Supported format: CSV (Comma Separated Values)
        </p>
      </header>

      {/* Main Content Area */}
      <main className="max-w-xl mx-auto w-full flex flex-col items-center justify-center my-auto space-y-6">
        
        {/* Upload Button & Dropdown Container */}
        <div className="relative w-full flex flex-col items-center">
          <button
            onClick={handleUploadClick}
            disabled={loading}
            className="w-full max-w-md bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-semibold py-4 px-6 rounded-xl shadow-lg transition-all duration-200 flex items-center justify-center space-x-3 text-lg cursor-pointer disabled:opacity-50"
          >
            <Upload className="w-6 h-6" />
            <span>Upload file</span>
          </button>

          {/* Multi-step dropdown */}
          {showDropdown && (
            <div className="absolute top-full mt-2 w-full max-w-md bg-white border border-red-100 rounded-xl shadow-xl overflow-hidden z-10 animate-fade-in">
              
              {/* Step 1: Main format choice (CSV vs FASTQ) */}
              {dropdownStep === 'main' && (
                <>
                  <div className="p-3 text-xs font-semibold text-red-500 uppercase tracking-wider border-b border-red-50 bg-red-50 flex items-center justify-between">
                    <span>Select File Format</span>
                  </div>
                  <button
                    onClick={() => setDropdownStep('csv-options')}
                    className="w-full text-left px-4 py-3.5 hover:bg-red-50 text-gray-800 font-medium flex items-center justify-between transition-colors cursor-pointer border-b border-gray-50"
                  >
                    <span className="flex items-center space-x-3">
                      <FileText className="w-5 h-5 text-red-600" />
                      <div>
                        <div className="font-semibold">CSV (Comma Separated Values)</div>
                        <div className="text-xs text-gray-500">Genetic expression tables & matrices</div>
                      </div>
                    </span>
                    <span className="text-xs bg-red-100 text-red-700 px-2.5 py-1 rounded-full font-semibold">Available</span>
                  </button>
                  <button
                    disabled
                    className="w-full text-left px-4 py-3.5 bg-gray-50 text-gray-400 font-medium flex items-center justify-between cursor-not-allowed"
                  >
                    <span className="flex items-center space-x-3">
                      <FileText className="w-5 h-5 text-gray-300" />
                      <div>
                        <div className="font-semibold">FASTQ (Sequencing Data)</div>
                        <div className="text-xs text-gray-400">Raw sequencing reads</div>
                      </div>
                    </span>
                    <span className="text-xs bg-gray-200 text-gray-600 px-2.5 py-1 rounded-full">Soon</span>
                  </button>
                </>
              )}

              {/* Step 2: CSV options (Synthetic Data vs Upload from Computer) */}
              {dropdownStep === 'csv-options' && (
                <>
                  <div className="p-3 text-xs font-semibold text-red-500 uppercase tracking-wider border-b border-red-50 bg-red-50 flex items-center justify-between">
                    <button 
                      onClick={() => setDropdownStep('main')}
                      className="flex items-center space-x-1 text-red-600 hover:text-red-800 cursor-pointer font-bold"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <span>Choose CSV Source</span>
                    <span className="w-8"></span>
                  </div>
                  <button
                    onClick={() => handleSelectCsvOption('synthetic')}
                    className="w-full text-left px-4 py-3.5 hover:bg-red-50 text-gray-800 font-medium flex items-center justify-between transition-colors cursor-pointer border-b border-gray-50"
                  >
                    <span className="flex items-center space-x-3">
                      <Database className="w-5 h-5 text-red-600" />
                      <div>
                        <div className="font-semibold">Using our ready synthetic data</div>
                        <div className="text-xs text-gray-500">Choose from pre-loaded sample datasets in data/</div>
                      </div>
                    </span>
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                  </button>
                  <button
                    onClick={() => handleSelectCsvOption('computer')}
                    className="w-full text-left px-4 py-3.5 hover:bg-red-50 text-gray-800 font-medium flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span className="flex items-center space-x-3">
                      <FolderOpen className="w-5 h-5 text-red-600" />
                      <div>
                        <div className="font-semibold">Uploading your own file</div>
                        <div className="text-xs text-gray-500">Select CSV file from your computer folders</div>
                      </div>
                    </span>
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                  </button>
                </>
              )}

              {/* Step 3: Synthetic file list from data/ */}
              {dropdownStep === 'synthetic-list' && (
                <>
                  <div className="p-3 text-xs font-semibold text-red-500 uppercase tracking-wider border-b border-red-50 bg-red-50 flex items-center justify-between">
                    <button 
                      onClick={() => setDropdownStep('csv-options')}
                      className="flex items-center space-x-1 text-red-600 hover:text-red-800 cursor-pointer font-bold"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <span>Select Synthetic Dataset</span>
                    <span className="w-8"></span>
                  </div>
                  <div className="max-h-60 overflow-y-auto divide-y divide-gray-100">
                    {loadingSyntheticFiles ? (
                      <div className="p-4 text-center text-xs text-red-600 animate-pulse">
                        Loading available synthetic datasets...
                      </div>
                    ) : syntheticFiles.length === 0 ? (
                      <div className="p-4 text-center text-xs text-gray-500">
                        No synthetic files found in data/
                      </div>
                    ) : (
                      syntheticFiles.map((synthFile) => (
                        <button
                          key={synthFile.filename}
                          onClick={() => handleSelectSyntheticFile(synthFile.filename)}
                          className="w-full text-left px-4 py-3 hover:bg-red-50 text-gray-800 flex items-center justify-between transition-colors cursor-pointer"
                        >
                          <div className="min-w-0 pr-2">
                            <div className="text-sm font-bold text-gray-900 truncate">{synthFile.filename}</div>
                            <div className="text-xs text-gray-500">
                              Rows: {synthFile.rows} • Columns: {synthFile.columns} • {(synthFile.size / 1024).toFixed(1)} KB
                            </div>
                          </div>
                          <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded shrink-0 font-medium">Select</span>
                        </button>
                      ))
                    )}
                  </div>
                </>
              )}

            </div>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-sm text-red-600 font-medium animate-pulse">
            Processing file through backend analysis engine...
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="w-full max-w-md p-4 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-3 text-red-700 shadow-sm">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="text-sm font-medium">{error}</div>
          </div>
        )}

        {/* File Details Display (Beneath button as per task requirements) */}
        {fileDetails && (
          <div className="w-full max-w-md p-5 bg-white border border-red-200 rounded-xl space-y-3 shadow-md">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-red-50 border border-red-100 rounded-lg text-red-600">
                <FileText className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-900 truncate">{fileDetails.filename}</p>
                <p className="text-xs text-gray-500">
                  Size: {(fileDetails.size / 1024).toFixed(2)} KB • Rows: {fileDetails.rows} • Columns: {fileDetails.columns}
                </p>
              </div>
              <CheckCircle2 className="w-6 h-6 text-red-600 shrink-0" />
            </div>

            <div className="pt-2 border-t border-gray-100 text-xs text-gray-600">
              <span className="font-semibold text-red-700">Columns preview:</span> {fileDetails.column_names.slice(0, 5).join(', ')}
              {fileDetails.column_names.length > 5 ? '...' : ''}
            </div>
          </div>
        )}

        {/* Continue to workspace button */}
        {fileDetails && (
          <button
            type="button"
            onClick={() => onContinue(fileDetails)}
            className="w-full max-w-md bg-gray-900 hover:bg-black text-white font-semibold py-4 px-6 rounded-xl shadow-lg transition-all duration-200 flex items-center justify-center space-x-3 text-lg cursor-pointer animate-fade-in"
          >
            <span>Continue to workspace</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </main>

      {/* Footer / MVP Notice */}
      <footer className="text-center text-xs text-gray-500 space-y-1">
        <div className="inline-block py-1.5 px-3 bg-red-50 border border-red-200 rounded-lg text-red-700 font-medium shadow-2xs">
          MVP / Beta Version - First Page (Uploading File)
        </div>
        <p>© 2026 Biosol. All rights reserved.</p>
      </footer>
    </div>
  );
}
