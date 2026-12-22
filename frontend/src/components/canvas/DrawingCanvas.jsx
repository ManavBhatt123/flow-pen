import { useCallback, useRef } from "react";

import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  useReactFlow,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

import ShapeNode from "../shapes/ShapeNode";
import FreehandNode from "../shapes/FreehandNode";
import TextNode from "../shapes/TextNode";

const nodeTypes = {
  shape: ShapeNode,
  freehand: FreehandNode,
  text: TextNode,
};

const SUPPORTED_SHAPES = ["rectangle", "circle", "diamond"];

function CanvasWorkspace({
  mode,
  activeTool,
  setActiveTool,
  nodes,
  setNodes,
  onNodesChange,
  onSelectionChange,
}) {
  const { screenToFlowPosition } = useReactFlow();

  const drawingRef = useRef({
    id: null,
    type: null,
    startPoint: null,
    points: [],
  });

  // Start drawing
  const handlePointerDown = useCallback(
    (event) => {
      if (event.button !== 0) return;

      if (!event.target.closest(".react-flow__pane")) return;

      const isPen = activeTool === "pen";
      const isShape = SUPPORTED_SHAPES.includes(activeTool);
      const isText = activeTool === "text";

      // Create text object
      if (isText) {
        const id = crypto.randomUUID();

        const position = screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });

        setNodes((currentNodes) => [
          ...currentNodes,
          {
            id,
            type: "text",
            position,
            data: {
              text: "Double-click to edit",
              mode,
              textColor: mode === "sketch" ? "#0f172a" : "#ffffff",
              fontSize: 16,
            },
            style: {
              width: 180,
              height: 50,
              background: "transparent",
              border: "none",
            },
          },
        ]);

        setActiveTool("select");
        return;
      }

      if (!isPen && !isShape) return;

      event.preventDefault();
      event.stopPropagation();

      event.currentTarget.setPointerCapture(event.pointerId);

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const id = crypto.randomUUID();

      drawingRef.current = {
        id,
        type: isPen ? "pen" : "shape",
        startPoint: position,
        points: [position],
      };

      // Create freehand node
      if (isPen) {
        setNodes((currentNodes) => [
          ...currentNodes,
          {
            id,
            type: "freehand",
            position,
            data: {
              mode,
              color: mode === "sketch" ? "#334155" : "#a78bfa",
              strokeWidth: 3,
              points: [[8, 8]],
              width: 16,
              height: 16,
            },
            style: {
              width: 16,
              height: 16,
              minWidth: 0,
              minHeight: 0,
              padding: 0,
              border: "none",
              background: "transparent",
            },
            selectable: true,
          },
        ]);

        return;
      }

      // Create geometric shape
      setNodes((currentNodes) => [
        ...currentNodes,
        {
          id,
          type: "shape",
          position,
          data: {
            shape: activeTool,
            mode,
            fillColor: mode === "sketch" ? "#fef3c7" : "#1e293b",
            strokeColor: mode === "sketch" ? "#334155" : "#a78bfa",
            strokeWidth: 2,
            textColor: mode === "sketch" ? "#0f172a" : "#ffffff",
          },
          style: {
            width: 1,
            height: 1,
            minWidth: 0,
            minHeight: 0,
          },
        },
      ]);
    },
    [activeTool, mode, screenToFlowPosition, setNodes, setActiveTool],
  );

  // Update drawing while pointer moves
  const handlePointerMove = useCallback(
    (event) => {
      const drawing = drawingRef.current;

      if (!drawing.id) return;

      const currentPoint = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      // Freehand pen
      if (drawing.type === "pen") {
        drawing.points.push(currentPoint);

        const points = drawing.points;
        const padding = 8;

        const minX = Math.min(...points.map((point) => point.x));
        const minY = Math.min(...points.map((point) => point.y));
        const maxX = Math.max(...points.map((point) => point.x));
        const maxY = Math.max(...points.map((point) => point.y));

        const width = Math.max(maxX - minX, 1) + padding * 2;
        const height = Math.max(maxY - minY, 1) + padding * 2;

        const localPoints = points.map((point) => [
          point.x - minX + padding,
          point.y - minY + padding,
        ]);

        setNodes((currentNodes) =>
          currentNodes.map((node) =>
            node.id === drawing.id
              ? {
                  ...node,
                  position: {
                    x: minX - padding,
                    y: minY - padding,
                  },
                  data: {
                    ...node.data,
                    points: localPoints,
                    width,
                    height,
                  },
                  style: {
                    width,
                    height,
                    minWidth: 0,
                    minHeight: 0,
                    padding: 0,
                    border: "none",
                    background: "transparent",
                  },
                }
              : node,
          ),
        );

        return;
      }

      // Geometric shapes
      const start = drawing.startPoint;

      const x = Math.min(start.x, currentPoint.x);
      const y = Math.min(start.y, currentPoint.y);

      const width = Math.max(Math.abs(currentPoint.x - start.x), 1);

      const height = Math.max(Math.abs(currentPoint.y - start.y), 1);

      setNodes((currentNodes) =>
        currentNodes.map((node) =>
          node.id === drawing.id
            ? {
                ...node,
                position: { x, y },
                style: {
                  width,
                  height,
                  minWidth: 0,
                  minHeight: 0,
                },
              }
            : node,
        ),
      );
    },
    [screenToFlowPosition, setNodes],
  );

  // Finish drawing
  const finishDrawing = useCallback(() => {
    const drawing = drawingRef.current;

    if (!drawing.id) return;

    const { id, type, points } = drawing;

    if (type === "shape") {
      setNodes((currentNodes) =>
        currentNodes.filter((node) => {
          if (node.id !== id) return true;

          return (
            Number(node.style?.width || 0) >= 5 &&
            Number(node.style?.height || 0) >= 5
          );
        }),
      );

      setActiveTool("select");
    }

    if (type === "pen" && points.length < 2) {
      setNodes((currentNodes) => currentNodes.filter((node) => node.id !== id));
    }

    drawingRef.current = {
      id: null,
      type: null,
      startPoint: null,
      points: [],
    };
  }, [setNodes, setActiveTool]);

  const handlePointerUp = useCallback(
    (event) => {
      if (drawingRef.current.id) {
        finishDrawing();
      }

      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    },
    [finishDrawing],
  );

  const handlePointerCancel = useCallback(() => {
    finishDrawing();
  }, [finishDrawing]);

  return (
    <main
      className={`relative flex-1 min-w-0 min-h-0 w-full h-full overflow-hidden ${
        mode === "sketch" ? "bg-[#f8f8f5]" : "bg-[#111318]"
      }`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
    >
      <ReactFlow
        nodes={nodes}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onSelectionChange={onSelectionChange}
        nodesDraggable={activeTool === "select"}
        elementsSelectable={activeTool === "select"}
        nodesConnectable={false}
        panOnDrag={activeTool === "hand"}
        panOnScroll
        zoomOnScroll
        fitView
        style={{
          width: "100%",
          height: "100%",
        }}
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
