import React, { useState, useRef } from 'react';
import { Upload, FileText, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { uploadCsvFile } from '../../services/api';

export default function LandingPage({ onContinue }) {
  const [file, setFile] = useState(null);
  const [fileDetails, setFileDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  
  const fileInputRef = useRef(null);

  const handleUploadClick = () => {
    setShowDropdown(!showDropdown);
  };

  const handleSelectFileType = (type) => {
    setShowDropdown(false);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setError('');
    setLoading(true);

    try {
      const response = await uploadCsvFile(selectedFile);
      setFileDetails(response);
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
      setFile(null);
      setFileDetails(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col justify-between p-6 md:p-12">
      {/* Hidden file input handled entirely by backend/app/main.py */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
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

          {/* File type selection dropdown */}
          {showDropdown && (
            <div className="absolute top-full mt-2 w-full max-w-md bg-white border border-red-100 rounded-xl shadow-xl overflow-hidden z-10">
              <div className="p-2 text-xs font-semibold text-red-500 uppercase tracking-wider border-b border-red-50 bg-red-50">
                Select File Type
              </div>
              <button
                onClick={() => handleSelectFileType('csv')}
                className="w-full text-left px-4 py-3 hover:bg-red-50 text-gray-800 font-medium flex items-center justify-between transition-colors"
              >
                <span className="flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-red-600" />
                  <span>CSV (Genetic Data)</span>
                </span>
                <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">Available</span>
              </button>
              <button
                onClick={() => handleSelectFileType('fastq')}
                className="w-full text-left px-4 py-3 hover:bg-gray-50 text-gray-400 font-medium flex items-center justify-between transition-colors"
              >
                <span className="flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-gray-300" />
                  <span>FASTQ (Coming Soon)</span>
                </span>
              </button>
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
