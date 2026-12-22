import { useCallback, useState } from "react";
import { useNodesState } from "@xyflow/react";

import TopToolbar from "../components/toolbar/TopToolbar";
import BottomToolbar from "../components/toolbar/BottomToolbar";
import DrawingCanvas from "../components/canvas/DrawingCanvas";
import PropertiesPanel from "../components/panels/PropertiesPanel";

function Editor() {
  const [mode, setMode] = useState("clean");
  const [activeTool, setActiveTool] = useState("select");

  // Shared node state
  const [nodes, setNodes, onNodesChange] = useNodesState([]);

  // Currently selected object
  const [selectedNodeId, setSelectedNodeId] = useState(null);

  const selectedNode = nodes.find((node) => node.id === selectedNodeId) || null;

  // Update properties of the selected object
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

  // Delete selected object
  const deleteSelectedNode = useCallback(() => {
    if (!selectedNodeId) return;

    setNodes((currentNodes) =>
      currentNodes.filter((node) => node.id !== selectedNodeId),
    );

    setSelectedNodeId(null);
  }, [selectedNodeId, setNodes]);

  return (
    <div className="h-screen w-full flex flex-col overflow-hidden">
      <TopToolbar mode={mode} setMode={setMode} />

      <div className="flex flex-1 min-h-0">
        <DrawingCanvas
          mode={mode}
          activeTool={activeTool}
          setActiveTool={setActiveTool}
          nodes={nodes}
          setNodes={setNodes}
          onNodesChange={onNodesChange}
          onSelectionChange={(event) => {
            setSelectedNodeId(event.nodes[0]?.id || null);
          }}
        />

        <PropertiesPanel
          selectedNode={selectedNode}
          updateSelectedNode={updateSelectedNode}
          deleteSelectedNode={deleteSelectedNode}
        />
      </div>

      <BottomToolbar activeTool={activeTool} setActiveTool={setActiveTool} />
    </div>
  );
}

export default Editor;
