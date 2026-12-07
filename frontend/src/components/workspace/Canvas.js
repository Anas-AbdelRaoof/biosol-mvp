import React, { useState, useCallback, useRef } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

const initialNodes = [
  {
    id: 'upload-node-1',
    type: 'default',
    position: { x: 250, y: 50 },
    data: {
      label: (
        <div className="p-3 bg-red-600 text-white rounded-xl shadow-md min-w-[200px]">
          <div className="text-[10px] uppercase tracking-wider font-bold opacity-80">Starting Node</div>
          <div className="text-sm font-extrabold">📁 Uploaded CSV File</div>
          <div className="text-[11px] opacity-90 mt-1">Right-click block to delete</div>
        </div>
      ),
      type: 'upload',
      name: 'Uploaded CSV File'
    },
    style: { background: 'transparent', border: 'none', padding: 0 }
  }
];

const initialEdges = [];

export default function Canvas({ onSelectNode, uploadedFileData }) {
  const reactFlowWrapper = useRef(null);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [errorBanner, setErrorBanner] = useState(null);

  // Helper to show temporary error banners for invalid connections
  const showError = (msg) => {
    setErrorBanner(msg);
    setTimeout(() => setErrorBanner(null), 5000);
  };

  const onConnect = useCallback(
    (params) => {
      const sourceNode = nodes.find((n) => n.id === params.source);
      const targetNode = nodes.find((n) => n.id === params.target);

      if (!sourceNode || !targetNode) return;

      const sourceType = sourceNode.data.type;
      const targetType = targetNode.data.type;

      // Strict Connection Rules Validation based on docs/PLAN.md
      
      // 1. Terminal blocks cannot have outgoing connections
      const terminalTypes = ['file_info', 'file_nd', 'box_plot', 'heatmap', 'pca_plot', 'volcano_plot'];
      if (terminalTypes.includes(sourceType)) {
        showError(`Rule Error: '${sourceNode.data.name || sourceType}' is a terminal/output block and cannot connect to other blocks.`);
        return;
      }

      // 2. Volcano plot STRICT requirement: only accepts DEG table output (deg_analysis)
      if (targetType === 'volcano_plot' && sourceType !== 'deg_analysis') {
        showError(`Strict Rule Error: Volcano Plot requires Differential Expression (DEG) table output. Cannot connect from ${sourceNode.data.name}.`);
        return;
      }

      // 3. DEG analysis expects processed data (cleaned/filtered/transformed)
      if (targetType === 'deg_analysis' && sourceType === 'upload') {
        showError(`Rule Error: Differential Expression requires cleaned or transformed data, not raw Uploaded CSV directly.`);
        return;
      }

      // If valid, add edge
      setErrorBanner(null);
      setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#dc2626', strokeWidth: 2 } }, eds));
    },
    [nodes, setEdges]
  );

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      if (!reactFlowInstance || !reactFlowWrapper.current) return;

      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const rawData = event.dataTransfer.getData('application/reactflow');
      if (!rawData) return;

      const blockInfo = JSON.parse(rawData);
      const position = reactFlowInstance.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      // Determine color styling
      let bgClass = 'bg-white';
      let borderClass = 'border-gray-200';
      let textClass = 'text-gray-800';

      if (blockInfo.color === 'yellow') {
        bgClass = 'bg-yellow-50';
        borderClass = 'border-yellow-300';
        textClass = 'text-yellow-900';
      } else if (blockInfo.color === 'lime') {
        bgClass = 'bg-lime-50';
        borderClass = 'border-lime-300';
        textClass = 'text-lime-900';
      } else if (blockInfo.color === 'orange') {
        bgClass = 'bg-orange-50';
        borderClass = 'border-orange-300';
        textClass = 'text-orange-900';
      } else if (blockInfo.color === 'blue') {
        bgClass = 'bg-blue-50';
        borderClass = 'border-blue-300';
        textClass = 'text-blue-900';
      }

      const newNode = {
        id: `${blockInfo.type}-${Date.now()}`,
        type: 'default',
        position,
        data: {
          label: (
            <div className={`p-3 ${bgClass} border ${borderClass} rounded-xl shadow-md min-w-[210px]`}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-white/80 border border-black/5">
                  {blockInfo.category}
                </span>
                <span className="w-2 h-2 rounded-full bg-red-500"></span>
              </div>
              <div className={`text-sm font-extrabold ${textClass}`}>{blockInfo.label}</div>
              <div className="text-[10px] text-gray-500 mt-1">Right-click to delete</div>
            </div>
          ),
          type: blockInfo.type,
          category: blockInfo.category,
          name: blockInfo.label,
        },
        style: { background: 'transparent', border: 'none', padding: 0 }
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes]
  );

  const handleNodeClick = (event, node) => {
    if (onSelectNode) {
      onSelectNode(node);
    }
  };

  // Right-click on node to delete
  const handleNodeContextMenu = (event, node) => {
    event.preventDefault();
    // Do not delete starting upload node if desired, or allow deleting any node except starting upload node
    if (node.id === 'upload-node-1') {
      showError("Cannot delete the starting Uploaded CSV File node.");
      return;
    }

    setNodes((nds) => nds.filter((n) => n.id !== node.id));
    setEdges((eds) => eds.filter((e) => e.source !== node.id && e.target !== node.id));
    if (onSelectNode) {
      onSelectNode(null);
    }
  };

  return (
    <div className="flex-1 h-full relative bg-slate-50" ref={reactFlowWrapper}>
      {/* Error banner for invalid connection attempts */}
      {errorBanner && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50 bg-red-600 text-white px-5 py-3 rounded-xl shadow-xl flex items-center space-x-3 animate-bounce">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span className="text-xs font-semibold">{errorBanner}</span>
        </div>
      )}

      {/* Helper guide banner */}
      <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur-xs border border-gray-200 px-4 py-2.5 rounded-xl shadow-sm flex items-center space-x-2 text-xs text-gray-700">
        <Info className="w-4 h-4 text-red-600 shrink-0" />
        <span>
          <strong className="text-gray-900">Tip:</strong> Right-click any block on the canvas to delete it.
        </span>
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={setReactFlowInstance}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onNodeClick={handleNodeClick}
        onNodeContextMenu={handleNodeContextMenu}
        fitView
      >
        <Background color="#cbd5e1" gap={20} size={1} />
        <Controls className="bg-white border border-gray-200 shadow-md rounded-lg overflow-hidden" />
        <MiniMap zoomable pannable className="bg-white border border-gray-200 shadow-md rounded-lg overflow-hidden" />
      </ReactFlow>
    </div>
  );
}
