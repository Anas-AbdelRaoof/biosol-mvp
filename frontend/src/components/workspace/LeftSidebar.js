import React, { useState } from 'react';
import { Play, FileText, BarChart2, PieChart, Activity, Layers, CheckCircle2, Sliders, RefreshCw, Filter, AlertCircle } from 'lucide-react';
import createPlotlyComponent from 'react-plotly.js/factory';
import Plotly from 'plotly.js-dist-min';
import {
  getFileInfo,
  getFileNd,
  cleanColumn,
  filterGenes,
  transformColumn,
  getBoxPlot,
  getHeatmap,
  getPca,
  runDeg,
  runVolcano
} from '../../services/api';

const Plot = createPlotlyComponent(Plotly);

export default function LeftSidebar({ selectedNode, uploadedFileData, width = 320, onResize }) {
  const [isRunning, setIsRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [apiResult, setApiResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [pThreshold, setPThreshold] = useState(0.05);
  const [fcThreshold, setFcThreshold] = useState(1.0);
  const [cleanMethod, setCleanMethod] = useState('zero');
  const [minExpr, setMinExpr] = useState(10.0);
  const [minSamples, setMinSamples] = useState(2);

  const handleRun = async () => {
    if (!selectedNode) return;
    setIsRunning(true);
    setHasRun(false);
    setErrorMsg(null);
    setApiResult(null);

    const nodeType = selectedNode.data.type;

    try {
      let res = null;
      if (nodeType === 'file_info') {
        res = await getFileInfo();
      } else if (nodeType === 'file_nd') {
        res = await getFileNd();
      } else if (nodeType === 'clean_col') {
        res = await cleanColumn({ columns: 'all', method: cleanMethod });
      } else if (nodeType === 'filter_genes') {
        res = await filterGenes({ x_min_expr: minExpr, y_min_samples: minSamples });
      } else if (nodeType === 'transform_col') {
        res = await transformColumn({ columns: 'all' });
      } else if (nodeType === 'box_plot') {
        res = await getBoxPlot();
      } else if (nodeType === 'heatmap') {
        res = await getHeatmap({ method: 'pearson' });
      } else if (nodeType === 'pca_plot') {
        res = await getPca({});
      } else if (nodeType === 'deg_analysis') {
        res = await runDeg({});
      } else if (nodeType === 'volcano_plot') {
        res = await runVolcano({ p_threshold: pThreshold, fc_threshold: fcThreshold });
      } else {
        res = { message: "Analysis block executed successfully." };
      }

      setApiResult(res);
      setHasRun(true);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || err.message || "Failed to execute backend analysis.");
      setHasRun(true);
    } finally {
      setIsRunning(false);
    }
  };

  // Reset run state when selected node changes
  React.useEffect(() => {
    setHasRun(false);
    setApiResult(null);
    setErrorMsg(null);
  }, [selectedNode]);

  if (!selectedNode) {
    return (
      <div 
        style={{ width: `${width}px` }}
        className="relative bg-white border-r border-gray-200 flex flex-col h-full shadow-sm z-20 overflow-x-auto overflow-y-hidden shrink-0"
      >
        <div
          onMouseDown={onResize}
          className="absolute top-0 right-0 w-2 h-full cursor-ew-resize hover:bg-red-500 transition-colors z-30"
          title="Drag to resize sidebar"
        />
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between min-w-[260px]">
          <div className="flex items-center space-x-2">
            <BarChart2 className="w-5 h-5 text-red-600" />
            <h2 className="font-bold text-gray-800 text-sm tracking-tight">Result Window</h2>
          </div>
          <span className="text-xs text-gray-400 font-medium">No Node Selected</span>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-3 min-w-[260px]">
          <div className="p-4 bg-red-50 text-red-600 rounded-full">
            <FileText className="w-8 h-8" />
          </div>
          <p className="text-sm font-semibold text-gray-800">Select a block on the canvas</p>
          <p className="text-xs text-gray-500">
            Click any analysis block in your workspace canvas to inspect settings and run real backend analysis.
          </p>
        </div>
      </div>
    );
  }

  const nodeType = selectedNode.data.type;
  const nodeName = selectedNode.data.name;
  const category = selectedNode.data.category;

  return (
    <div 
      style={{ width: `${width}px` }}
      className="relative bg-white border-r border-gray-200 flex flex-col h-full shadow-sm z-20 overflow-x-auto overflow-y-hidden shrink-0"
    >
      <div
        onMouseDown={onResize}
        className="absolute top-0 right-0 w-2 h-full cursor-ew-resize hover:bg-red-500 transition-colors z-30"
        title="Drag to resize sidebar"
      />
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between min-w-[260px]">
        <div className="flex items-center space-x-2">
          <BarChart2 className="w-5 h-5 text-red-600" />
          <h2 className="font-bold text-gray-800 text-sm tracking-tight">Result Window</h2>
        </div>
        <span className="text-xs bg-red-50 text-red-700 px-2 py-0.5 rounded-full font-medium border border-red-100">
          {category || 'Analysis'}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-auto p-4 space-y-4 min-w-[260px]">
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

        {/* Dynamic Controls based on block type */}
        {nodeType === 'clean_col' && (
          <div className="bg-lime-50/50 border border-lime-200 p-3 rounded-xl space-y-2 text-xs">
            <label className="font-bold text-lime-900">Cleaning Method [Y]:</label>
            <select
              value={cleanMethod}
              onChange={(e) => setCleanMethod(e.target.value)}
              className="w-full bg-white border border-lime-300 rounded-lg p-2 text-gray-800 font-medium"
            >
              <option value="zero">Replace NaN with 0</option>
              <option value="mean">Replace NaN with Mean</option>
              <option value="median">Replace NaN with Median</option>
            </select>
          </div>
        )}

        {nodeType === 'filter_genes' && (
          <div className="bg-lime-50/50 border border-lime-200 p-3 rounded-xl space-y-3 text-xs">
            <div className="font-bold text-lime-900">Filter Genes by [X] and [Y]:</div>
            <div>
              <label className="text-[11px] text-gray-700 font-semibold">Min Expression (X): {minExpr}</label>
              <input
                type="number"
                value={minExpr}
                onChange={(e) => setMinExpr(parseFloat(e.target.value))}
                className="w-full bg-white border border-lime-300 rounded-lg p-1.5 text-gray-800"
              />
            </div>
            <div>
              <label className="text-[11px] text-gray-700 font-semibold">Min Samples (Y): {minSamples}</label>
              <input
                type="number"
                value={minSamples}
                onChange={(e) => setMinSamples(parseInt(e.target.value))}
                className="w-full bg-white border border-lime-300 rounded-lg p-1.5 text-gray-800"
              />
            </div>
          </div>
        )}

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

        {/* Run Button */}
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
              <span>Run Backend Analysis</span>
            </>
          )}
        </button>

        {/* Results Display Area */}
        {isRunning && (
          <div className="py-8 text-center text-xs text-gray-500 animate-pulse space-y-2">
            <div className="w-6 h-6 border-2 border-red-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p>Running Python engine computation...</p>
          </div>
        )}

        {hasRun && errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-2 text-red-700 text-xs">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div><span className="font-bold">Error:</span> {errorMsg}</div>
          </div>
        )}

        {hasRun && !isRunning && !errorMsg && apiResult && (
          <div className="space-y-3 animate-fade-in">
            <div className="flex items-center space-x-2 text-xs font-bold text-green-700 bg-green-50 border border-green-200 p-2.5 rounded-lg">
              <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
              <span>Backend Computation Successful</span>
            </div>

            {/* Results based on node type */}
            {nodeType === 'file_info' && (
              <div className="bg-slate-900 text-slate-100 p-3 rounded-xl font-mono text-[11px] overflow-x-auto whitespace-pre-wrap">
                {apiResult.info}
              </div>
            )}

            {nodeType === 'file_nd' && (
              <div className="bg-slate-900 text-slate-100 p-3 rounded-xl font-mono text-[11px] overflow-x-auto whitespace-pre-wrap">
                {apiResult.nd}
              </div>
            )}

            {(nodeType === 'clean_col' || nodeType === 'filter_genes' || nodeType === 'transform_col') && (
              <div className="bg-lime-50 border border-lime-200 p-3.5 rounded-xl space-y-2 text-xs text-lime-900">
                <p className="font-bold flex items-center space-x-1.5">
                  <RefreshCw className="w-4 h-4 text-lime-600" />
                  <span>{apiResult.message}</span>
                </p>
                <p className="text-[11px] text-gray-700">
                  Current Data Shape: <strong className="text-gray-900">{apiResult.rows} rows &times; {apiResult.columns} cols</strong>
                </p>
              </div>
            )}

            {(nodeType === 'box_plot' || nodeType === 'heatmap' || nodeType === 'pca_plot' || nodeType === 'volcano_plot') && (
              <div className="bg-white border border-orange-200 p-3 rounded-xl space-y-2 shadow-2xs">
                <div className="text-xs font-bold text-orange-900">Plotly Interactive Figure Generated</div>
                <div className="w-full h-72 bg-white rounded-lg overflow-hidden border border-orange-100">
                  <Plot
                    data={apiResult.data || []}
                    layout={{
                      ...(apiResult.layout || {}),
                      autosize: true,
                      margin: { t: 30, r: 20, l: 40, b: 40 },
                    }}
                    config={{ responsive: true, displayModeBar: true }}
                    style={{ width: '100%', height: '100%' }}
                  />
                </div>
                <p className="text-[11px] text-gray-500">Successfully computed via backend Plotly engine.</p>
              </div>
            )}

            {nodeType === 'deg_analysis' && (
              <div className="bg-white border border-blue-200 rounded-xl overflow-hidden text-xs shadow-2xs">
                <div className="bg-blue-100 px-3 py-2 font-bold text-blue-900 border-b border-blue-200 flex justify-between items-center">
                  <span>DEG Table (Scipy T-test)</span>
                  <span className="text-[10px] bg-blue-200 px-1.5 py-0.5 rounded text-blue-800">🟪 {apiResult.deg_results?.length || 0} Genes</span>
                </div>
                <div className="p-2 space-y-1.5 font-mono text-[10px] max-h-48 overflow-y-auto">
                  <div className="flex justify-between border-b border-gray-100 pb-1 font-bold text-gray-700">
                    <span>Gene</span><span>Log2FC</span><span>P-val</span>
                  </div>
                  {apiResult.deg_results?.slice(0, 10).map((row, idx) => (
                    <div key={idx} className="flex justify-between text-gray-800">
                      <span className="font-semibold">{row["Gene ID"]}</span>
                      <span className={row["Log2 Fold Change"] >= 0 ? "text-red-600" : "text-blue-600"}>
                        {row["Log2 Fold Change"].toFixed(2)}
                      </span>
                      <span>{row["P-value"].toExponential(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
