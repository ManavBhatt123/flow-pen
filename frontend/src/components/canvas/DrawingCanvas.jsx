import { useCallback, useRef } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  useNodesState,
  useReactFlow,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";
import ShapeNode from "../shapes/ShapeNode";

const nodeTypes = {
  shape: ShapeNode,
};

function CanvasWorkspace({ mode, activeTool, setActiveTool }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const { screenToFlowPosition } = useReactFlow();

  const startPoint = useRef(null);
  const drawingId = useRef(null);

  const handlePaneMouseDown = useCallback(
    (event) => {
      const supportedShapes = ["rectangle", "circle", "diamond"];

      if (!supportedShapes.includes(activeTool) || event.button !== 0) {
        return;
      }

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const id = crypto.randomUUID();

      startPoint.current = position;
      drawingId.current = id;

      setNodes((currentNodes) => [
        ...currentNodes,
        {
          id,
          type: "shape",
          position,
          data: {
            shape: activeTool,
            mode,
          },
          style: {
            width: 1,
            height: 1,
          },
        },
      ]);
    },
    [activeTool, mode, screenToFlowPosition, setNodes],
  );

  const handlePaneMouseMove = useCallback(
    (event) => {
      if (!startPoint.current || !drawingId.current) {
        return;
      }

      const currentPoint = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const start = startPoint.current;

      const x = Math.min(start.x, currentPoint.x);
      const y = Math.min(start.y, currentPoint.y);
      const width = Math.abs(currentPoint.x - start.x);
      const height = Math.abs(currentPoint.y - start.y);

      setNodes((currentNodes) =>
        currentNodes.map((node) =>
          node.id === drawingId.current
            ? {
                ...node,
                position: { x, y },
                style: { width, height },
              }
            : node,
        ),
      );
    },
    [screenToFlowPosition, setNodes],
  );

  const handlePaneMouseUp = useCallback(() => {
    if (!drawingId.current) return;

    const id = drawingId.current;

    setNodes((currentNodes) =>
      currentNodes.filter((node) => {
        if (node.id !== id) return true;

        const width = Number(node.style?.width ?? 0);
        const height = Number(node.style?.height ?? 0);

        return width >= 5 && height >= 5;
      }),
    );

    startPoint.current = null;
    drawingId.current = null;
    setActiveTool("select");
  }, [setNodes, setActiveTool]);

  
return (
  <main
    className={`relative flex-1 overflow-hidden ${
      mode === "sketch" ? "bg-[#f8f8f5]" : "bg-[#111318]"
    }`}
    onMouseDown={(event) => {
      if (event.target.closest(".react-flow__pane")) {
        handlePaneMouseDown(event);
      }
    }}
    onMouseMove={handlePaneMouseMove}
    onMouseUp={handlePaneMouseUp}
  >
    <ReactFlow
      nodes={nodes}
      nodeTypes={nodeTypes}
      onNodesChange={onNodesChange}
      nodesDraggable={activeTool === "select"}
      elementsSelectable={activeTool === "select"}
      nodesConnectable={false}
      panOnDrag={activeTool === "hand"}
      panOnScroll
      zoomOnScroll
      fitView
    >
      <Background
        variant="dots"
        gap={22}
        size={1}
        color={mode === "sketch" ? "#cbd5e1" : "#343944"}
      />
    </ReactFlow>

    <div className="absolute top-5 left-5 z-10 pointer-events-none">
      <p
        className={`text-xs ${
          mode === "sketch" ? "text-slate-500" : "text-slate-400"
        }`}
      >
        Untitled Board
      </p>
    </div>

    <div className="absolute bottom-5 left-5 z-10 pointer-events-none">
      <p
        className={`text-xs ${
          mode === "sketch" ? "text-slate-500" : "text-slate-400"
        }`}
      >
        100% · Flow Pen Canvas
      </p>
    </div>
  </main>
);

}

function DrawingCanvas(props) {
  return (
    <ReactFlowProvider>
      <CanvasWorkspace {...props} />
    </ReactFlowProvider>
  );
}

export default DrawingCanvas;
