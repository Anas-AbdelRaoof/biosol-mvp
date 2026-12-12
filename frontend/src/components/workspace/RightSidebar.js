import React, { useState } from 'react';
import { 
  FileText, 
  BarChart2, 
  Filter, 
  RefreshCw, 
  Sliders, 
  PieChart, 
  Activity, 
  ChevronDown, 
  ChevronRight,
  Layers,
  HelpCircle
} from 'lucide-react';

export default function RightSidebar({ onAddNode, width = 300, onResize }) {
  // Scratch-like expandable groups state
  const [expandedGroups, setExpandedGroups] = useState({
    overview: true,
    cleaning: true,
    visualization: true,
    analysis: true,
  });

  const toggleGroup = (groupKey) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupKey]: !prev[groupKey]
    }));
  };

  const handleDragStart = (e, blockType, blockCategory, blockName, colorTheme) => {
    e.dataTransfer.setData('application/reactflow', JSON.stringify({
      type: blockType,
      category: blockCategory,
      label: blockName,
      color: colorTheme
    }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const groups = [
    {
      key: 'overview',
      name: 'File overview',
      color: 'yellow',
      borderColor: 'border-yellow-300',
      bgColor: 'bg-yellow-50',
      headerBg: 'bg-yellow-100 text-yellow-900',
      dotColor: 'bg-yellow-500',
      dataType: '🟨 Text / Report',
      blocks: [
        { id: 'file_info', name: 'File info', desc: 'Structure, data types, rows & columns (df.info())', icon: FileText },
        { id: 'file_nd', name: 'File ND', desc: 'Numerical summary with biologist-friendly terms (df.describe())', icon: BarChart2 }
      ]
    },
    {
      key: 'cleaning',
      name: 'Cleaning and preparation',
      color: 'lime',
      borderColor: 'border-lime-300',
      bgColor: 'bg-lime-50',
      headerBg: 'bg-lime-100 text-lime-900',
      dotColor: 'bg-lime-500',
      dataType: '🟦 Processed Data',
      blocks: [
        { id: 'clean_col', name: 'Clean column [X]', desc: 'Replace NaN with 0, mean, median, or custom value', icon: RefreshCw },
        { id: 'filter_genes', name: 'Filter genes by [X], [Y]', desc: 'Remove noise and unexpressed genes (counts & samples)', icon: Filter },
        { id: 'transform_col', name: 'Transform column [X]', desc: 'Log2 transformation: np.log2(df + 1)', icon: Sliders }
      ]
    },
    {
      key: 'visualization',
      name: 'Data visualization and comparing',
      color: 'orange',
      borderColor: 'border-orange-300',
      bgColor: 'bg-orange-50',
      headerBg: 'bg-orange-100 text-orange-900',
      dotColor: 'bg-orange-500',
      dataType: '🟢 Visual / Plot',
      blocks: [
        { id: 'box_plot', name: 'Box plot', desc: 'Expression distribution boxplot across samples', icon: PieChart },
        { id: 'heatmap', name: 'Correlation heatmap [X]', desc: 'Sample similarity using Pearson/Spearman correlation', icon: Activity },
        { id: 'pca_plot', name: 'PCA plot grouped by [X]', desc: 'Dimensionality reduction & cluster analysis', icon: BarChart2 }
      ]
    },
    {
      key: 'analysis',
      name: 'Data analysis',
      color: 'blue',
      borderColor: 'border-blue-300',
      bgColor: 'bg-blue-50',
      headerBg: 'bg-blue-100 text-blue-900',
      dotColor: 'bg-blue-500',
      dataType: '🟪 DEG Table',
      blocks: [
        { id: 'deg_analysis', name: 'Differential expression (DEG)', desc: 'T-test & fold change between Control and Treatment', icon: Layers },
        { id: 'volcano_plot', name: 'Volcano plot using [X], [Y]', desc: 'Significant upregulated and downregulated genes scatter', icon: Activity }
      ]
    }
  ];

  return (
    <aside 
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
          <Layers className="w-5 h-5 text-red-600" />
          <h2 className="font-bold text-gray-800 text-sm tracking-tight">Analysis Blocks</h2>
        </div>
        <span className="text-xs text-gray-500 bg-gray-200 px-2 py-0.5 rounded-full font-medium">
          Scratch Palette
        </span>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-auto p-3 space-y-3 min-w-[260px]">
        <p className="text-xs text-gray-500 px-1 mb-2">
          Drag blocks onto the canvas or click to add. Follow path: <span className="font-semibold text-gray-700">Upload → Clean → Filter → Transform</span>.
        </p>

        {groups.map((group) => {
          const isExpanded = expandedGroups[group.key];
          return (
            <div 
              key={group.key}
              className={`border ${group.borderColor} rounded-xl overflow-hidden shadow-2xs transition-all`}
            >
              {/* Group Header (Scratch style) */}
              <button
                onClick={() => toggleGroup(group.key)}
                className={`w-full px-3.5 py-2.5 ${group.headerBg} flex items-center justify-between font-semibold text-xs transition-colors cursor-pointer`}
              >
                <div className="flex items-center space-x-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${group.dotColor}`}></span>
                  <span className="text-left font-bold">{group.name}</span>
                </div>
                <div className="flex items-center space-x-1.5 text-gray-600">
                  <span className="text-[10px] opacity-75 font-normal">{group.dataType}</span>
                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </div>
              </button>

              {/* Group Blocks (Appears beneath like Scratch when expanded) */}
              {isExpanded && (
                <div className={`p-2 space-y-2 ${group.bgColor}`}>
                  {group.blocks.map((block) => {
                    const IconComponent = block.icon || HelpCircle;
                    return (
                      <div
                        key={block.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, block.id, group.name, block.name, group.color)}
                        onClick={() => onAddNode && onAddNode({ type: block.id, category: group.name, label: block.name, color: group.color })}
                        className="bg-white border border-gray-200 hover:border-gray-400 p-2.5 rounded-lg shadow-2xs cursor-grab active:cursor-grabbing hover:shadow-sm transition-all group"
                        title="Drag onto canvas or click to add"
                      >
                        <div className="flex items-start space-x-2.5">
                          <div className={`p-1.5 rounded-md ${group.bgColor} text-gray-700 shrink-0 mt-0.5`}>
                            <IconComponent className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-gray-900 group-hover:text-red-600 transition-colors">
                              {block.name}
                            </p>
                            <p className="text-[11px] text-gray-500 leading-tight mt-0.5 line-clamp-2">
                              {block.desc}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="p-3 border-t border-gray-200 bg-gray-50 text-[11px] text-gray-500 text-center">
        Strict connection rules enforced by Biosol engine
      </div>
    </aside>
  );
}
