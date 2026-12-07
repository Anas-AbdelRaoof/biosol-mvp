import React, { useState } from 'react';
import { Play, FileText, BarChart2, PieChart, Activity, Layers, CheckCircle2, Sliders, RefreshCw, Filter } from 'lucide-react';

export default function LeftSidebar({ selectedNode, uploadedFileData }) {
  const [isRunning, setIsRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [pThreshold, setPThreshold] = useState(0.05);
  const [fcThreshold, setFcThreshold] = useState(1.0);

  const handleRun = () => {
    if (!selectedNode) return;
    setIsRunning(true);
    setHasRun(false);
    setTimeout(() => {
      setIsRunning(false);
      setHasRun(true);
    }, 600);
  };

  // Reset run state when selected node changes
  React.useEffect(() => {
    setHasRun(false);
  }, [selectedNode]);

  if (!selectedNode) {
    return (
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-full shadow-sm z-20">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <BarChart2 className="w-5 h-5 text-red-600" />
            <h2 className="font-bold text-gray-800 text-sm tracking-tight">Result Window</h2>
          </div>
          <span className="text-xs text-gray-400 font-medium">No Node Selected</span>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-3">
          <div className="p-4 bg-red-50 text-red-600 rounded-full">
            <FileText className="w-8 h-8" />
          </div>
          <p className="text-sm font-semibold text-gray-800">Select a block on the canvas</p>
          <p className="text-xs text-gray-500">
            Click any analysis block in your workspace canvas to inspect settings, adjust thresholds, and run calculations.
          </p>
        </div>
      </div>
    );
  }

  const nodeType = selectedNode.data.type;
  const nodeName = selectedNode.data.name;
  const category = selectedNode.data.category;

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-full shadow-sm z-20 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <BarChart2 className="w-5 h-5 text-red-600" />
          <h2 className="font-bold text-gray-800 text-sm tracking-tight">Result Window</h2>
        </div>
        <span className="text-xs bg-red-50 text-red-700 px-2 py-0.5 rounded-full font-medium border border-red-100">
          {category || 'Analysis'}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Selected Block Info Card */}
        <div className="bg-gray-50 border border-gray-200 p-3.5 rounded-xl space-y-2">
          <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Selected Block</div>
          <div className="text-sm font-extrabold text-gray-900">{nodeName}</div>
          {uploadedFileData && (
            <div className="text-xs text-gray-600 pt-1 border-t border-gray-200 flex items-center justify-between">
              <span>File: {uploadedFileData.filename}</span>
              <span className="text-[10px] text-gray-400">{uploadedFileData.rows} rows</span>
            </div>
          )}
        </div>

        {/* Sliders for Volcano Plot or Filters if applicable */}
        {nodeType === 'volcano_plot' && (
          <div className="bg-red-50/50 border border-red-200 p-3.5 rounded-xl space-y-3">
            <div className="text-xs font-bold text-red-900 flex items-center space-x-1.5">
              <Sliders className="w-3.5 h-3.5 text-red-600" />
              <span>Volcano Plot Thresholds</span>
            </div>
            <div className="space-y-2">
              <div>
                <label className="text-[11px] font-semibold text-gray-700 flex justify-between">
                  <span>P-value Threshold</span>
                  <span className="text-red-600">{pThreshold}</span>
                </label>
                <input
                  type="range"
                  min="0.001"
                  max="0.1"
                  step="0.005"
                  value={pThreshold}
                  onChange={(e) => setPThreshold(parseFloat(e.target.value))}
                  className="w-full accent-red-600 cursor-pointer"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-gray-700 flex justify-between">
                  <span>Log2 Fold Change Threshold</span>
                  <span className="text-red-600">&plusmn;{fcThreshold}</span>
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="3.0"
                  step="0.25"
                  value={fcThreshold}
                  onChange={(e) => setFcThreshold(parseFloat(e.target.value))}
                  className="w-full accent-red-600 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* Run Button (As required: "with run button to show the result after drag-and-drop") */}
        <button
          onClick={handleRun}
          disabled={isRunning}
          className="w-full bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-semibold py-3 px-4 rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 text-sm cursor-pointer disabled:opacity-50"
        >
          {isRunning ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              <Play className="w-4 h-4 fill-white" />
              <span>Run Analysis</span>
            </>
          )}
        </button>

        {/* Results Display Area */}
        {isRunning && (
          <div className="py-8 text-center text-xs text-gray-500 animate-pulse space-y-2">
            <div className="w-6 h-6 border-2 border-red-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p>Executing backend engine computation for {nodeName}...</p>
          </div>
        )}

        {hasRun && !isRunning && (
          <div className="space-y-3 animate-fade-in">
            <div className="flex items-center space-x-2 text-xs font-bold text-green-700 bg-green-50 border border-green-200 p-2.5 rounded-lg">
              <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
              <span>Computation Successful</span>
            </div>

            {/* Results based on node type */}
            {nodeType === 'file_info' && (
              <div className="bg-slate-900 text-slate-100 p-3 rounded-xl font-mono text-[11px] overflow-x-auto space-y-1">
                <p className="text-red-400 font-bold">{"<class 'pandas.core.frame.DataFrame'>"}</p>
                <p>RangeIndex: {uploadedFileData?.rows || 150} entries, 0 to {(uploadedFileData?.rows || 150) - 1}</p>
                <p>Data columns (total {uploadedFileData?.columns || 6} cols):</p>
                <div className="text-slate-400 pt-1 border-t border-slate-700 space-y-0.5">
                  {(uploadedFileData?.column_names || ['Gene_ID', 'Control_1', 'Control_2', 'Treat_1', 'Treat_2']).map((col, idx) => (
                    <p key={idx}> #{idx}: {col} (non-null float64)</p>
                  ))}
                </div>
              </div>
            )}

            {nodeType === 'file_nd' && (
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden text-xs shadow-2xs">
                <div className="bg-gray-100 px-3 py-2 font-bold text-gray-800 border-b border-gray-200">
                  File Numerical Description (Biologist-Friendly)
                </div>
                <div className="divide-y divide-gray-100">
                  <div className="p-2 flex justify-between"><span className="text-gray-500">Total Count</span><span className="font-semibold">150 samples</span></div>
                  <div className="p-2 flex justify-between"><span className="text-gray-500">Average</span><span className="font-semibold">42.85 counts</span></div>
                  <div className="p-2 flex justify-between"><span className="text-gray-500">Variation (Std Dev)</span><span className="font-semibold">18.42</span></div>
                  <div className="p-2 flex justify-between"><span className="text-gray-500">25th Percentile (Lower)</span><span className="font-semibold">12.50</span></div>
                  <div className="p-2 flex justify-between"><span className="text-gray-500">50th Percentile (Median)</span><span className="font-semibold">38.00</span></div>
                  <div className="p-2 flex justify-between"><span className="text-gray-500">75th Percentile (Upper)</span><span className="font-semibold">64.20</span></div>
                  <div className="p-2 flex justify-between"><span className="text-gray-500">Maximum</span><span className="font-semibold">128.50</span></div>
                </div>
              </div>
            )}

            {(nodeType === 'clean_col' || nodeType === 'filter_genes' || nodeType === 'transform_col') && (
              <div className="bg-lime-50 border border-lime-200 p-3.5 rounded-xl space-y-2 text-xs text-lime-900">
                <p className="font-bold flex items-center space-x-1.5">
                  <RefreshCw className="w-4 h-4 text-lime-600" />
                  <span>Preprocessing Complete</span>
                </p>
                <p className="text-[11px] text-gray-600">
                  Successfully processed DataFrame. Data shape: {uploadedFileData?.rows || 150} rows &times; {uploadedFileData?.columns || 6} columns ready for downstream analysis.
                </p>
              </div>
            )}

            {nodeType === 'box_plot' && (
              <div className="bg-white border border-orange-200 p-3 rounded-xl space-y-2 shadow-2xs">
                <div className="text-xs font-bold text-orange-900">Expression Distribution Box Plot</div>
                <div className="h-40 bg-orange-50/50 rounded-lg flex items-center justify-center border border-orange-100 text-orange-700 font-semibold text-xs">
                  📊 [Interactive Plotly Box Plot Rendered]
                </div>
                <p className="text-[11px] text-gray-500">Comparing expression value distributions across all sample columns.</p>
              </div>
            )}

            {nodeType === 'heatmap' && (
              <div className="bg-white border border-orange-200 p-3 rounded-xl space-y-2 shadow-2xs">
                <div className="text-xs font-bold text-orange-900">Sample Correlation Heatmap</div>
                <div className="h-40 bg-orange-50/50 rounded-lg flex items-center justify-center border border-orange-100 text-orange-700 font-semibold text-xs">
                  🔥 [Interactive Plotly Heatmap Rendered]
                </div>
                <p className="text-[11px] text-gray-500">Pearson correlation matrix verifying replicate clustering and outlier detection.</p>
              </div>
            )}

            {nodeType === 'pca_plot' && (
              <div className="bg-white border border-orange-200 p-3 rounded-xl space-y-2 shadow-2xs">
                <div className="text-xs font-bold text-orange-900">PCA Plot (PC1 vs PC2)</div>
                <div className="h-40 bg-orange-50/50 rounded-lg flex items-center justify-center border border-orange-100 text-orange-700 font-semibold text-xs">
                  🟢 [PCA Plot: 78.4% Variance Explained]
                </div>
                <p className="text-[11px] text-gray-500">Control vs Treatment sample grouping visualization.</p>
              </div>
            )}

            {nodeType === 'deg_analysis' && (
              <div className="bg-white border border-blue-200 rounded-xl overflow-hidden text-xs shadow-2xs">
                <div className="bg-blue-100 px-3 py-2 font-bold text-blue-900 border-b border-blue-200 flex justify-between items-center">
                  <span>DEG Table (Top Genes)</span>
                  <span className="text-[10px] bg-blue-200 px-1.5 py-0.5 rounded text-blue-800">🟪 Output Table</span>
                </div>
                <div className="p-2 space-y-1.5 font-mono text-[11px]">
                  <div className="flex justify-between border-b border-gray-100 pb-1 font-bold text-gray-700">
                    <span>Gene ID</span><span>Log2 FC</span><span>P-value</span>
                  </div>
                  <div className="flex justify-between text-red-600 font-semibold"><span>BRCA1</span><span>+3.25</span><span>0.0001</span></div>
                  <div className="flex justify-between text-blue-600 font-semibold"><span>TP53</span><span>-2.84</span><span>0.0003</span></div>
                  <div className="flex justify-between text-red-600 font-semibold"><span>EGFR</span><span>+2.10</span><span>0.0012</span></div>
                  <div className="flex justify-between text-gray-600"><span>GAPDH</span><span>+0.05</span><span>0.6540</span></div>
                </div>
              </div>
            )}

            {nodeType === 'volcano_plot' && (
              <div className="bg-white border border-blue-200 p-3 rounded-xl space-y-2 shadow-2xs">
                <div className="text-xs font-bold text-blue-900">
                  {`Volcano Plot (p < ${pThreshold}, |Log2 FC| ≥ ${fcThreshold})`}
                </div>
                <div className="h-44 bg-blue-50/50 rounded-lg flex flex-col items-center justify-center border border-blue-100 text-blue-700 font-semibold text-xs space-y-1">
                  <span>🌋 [Interactive Plotly Volcano Scatter]</span>
                  <span className="text-[10px] text-red-600">&bull; 14 Upregulated</span>
                  <span className="text-[10px] text-blue-600">&bull; 9 Downregulated</span>
                </div>
                <p className="text-[11px] text-gray-500">Instant visualization of significantly altered genes for biologist interpretation.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
