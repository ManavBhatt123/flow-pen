import { useCallback, useState } from "react";

import {
  addEdge,
  MarkerType,
  useNodesState,
  useEdgesState,
} from "@xyflow/react";

import TopToolbar from "../components/toolbar/TopToolbar";
import BottomToolbar from "../components/toolbar/BottomToolbar";
import DrawingCanvas from "../components/canvas/DrawingCanvas";
import PropertiesPanel from "../components/panels/PropertiesPanel";

function getInitialTheme() {
  try {
    const savedTheme = localStorage.getItem("flow-pen-theme");
    return savedTheme === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function Editor() {
  const [mode, setMode] = useState("clean");
  const [theme, setTheme] = useState(getInitialTheme);
  const [activeTool, setActiveTool] = useState("select");

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const [selectedNodeId, setSelectedNodeId] = useState(null);

  const selectedNode = nodes.find((node) => node.id === selectedNodeId) || null;

  const handleThemeChange = useCallback((nextTheme) => {
    setTheme(nextTheme);

    try {
      localStorage.setItem("flow-pen-theme", nextTheme);
    } catch {
      // The theme still works if browser storage is unavailable.
    }
  }, []);

  const onConnect = useCallback(
    (connection) => {
      setEdges((currentEdges) =>
        addEdge(
          {
            ...connection,
            type: "smoothstep",
            animated: false,
            style: {
              stroke: mode === "sketch" ? "#334155" : "#a78bfa",
              strokeWidth: 2,
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: mode === "sketch" ? "#334155" : "#a78bfa",
            },
          },
          currentEdges,
        ),
      );
    },
    [setEdges, mode],
  );

  const updateSelectedNode = useCallback(
    (updates) => {
      if (!selectedNodeId) return;

      setNodes((currentNodes) =>
        currentNodes.map((node) =>
          node.id === selectedNodeId
            ? {
                ...node,
                data: {
                  ...node.data,
                  ...updates,
                },
              }
            : node,
        ),
      );
    },
    [selectedNodeId, setNodes],
  );

  const deleteSelectedNode = useCallback(() => {
    if (!selectedNodeId) return;

    setNodes((currentNodes) =>
      currentNodes.filter((node) => node.id !== selectedNodeId),
    );

    setEdges((currentEdges) =>
      currentEdges.filter(
        (edge) =>
          edge.source !== selectedNodeId && edge.target !== selectedNodeId,
      ),
    );

    setSelectedNodeId(null);
  }, [selectedNodeId, setNodes, setEdges]);

  return (
    <div
      className={`flex h-screen w-full flex-col overflow-hidden ${
        theme === "light"
          ? "bg-slate-100 text-slate-900"
          : "bg-[#080d1d] text-white"
      }`}
    >
      <TopToolbar
        mode={mode}
        setMode={setMode}
        theme={theme}
        setTheme={handleThemeChange}
      />

      <div className="flex min-h-0 flex-1">
        <DrawingCanvas
          mode={mode}
          theme={theme}
          activeTool={activeTool}
          setActiveTool={setActiveTool}
          nodes={nodes}
          setNodes={setNodes}
          onNodesChange={onNodesChange}
          edges={edges}
          setEdges={setEdges}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onSelectionChange={({ nodes }) => {
            setSelectedNodeId(nodes[0]?.id || null);
          }}
        />

        <PropertiesPanel
          theme={theme}
          selectedNode={selectedNode}
          updateSelectedNode={updateSelectedNode}
          deleteSelectedNode={deleteSelectedNode}
        />
      </div>

      <BottomToolbar
        theme={theme}
        activeTool={activeTool}
        setActiveTool={setActiveTool}
      />
    </div>
  );
}

export default Editor;
