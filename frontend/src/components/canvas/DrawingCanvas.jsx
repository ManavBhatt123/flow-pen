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

const SUPPORTED_SHAPES = [
  "rectangle",
  "circle",
  "diamond",
  "database",
  "line",
  "arrow",
];

function CanvasWorkspace({
  mode,
  theme,
  activeTool,
  setActiveTool,
  nodes,
  setNodes,
  onNodesChange,
  edges,
  onEdgesChange,
  onConnect,
  onSelectionChange,
}) {
  const { screenToFlowPosition } = useReactFlow();
  const isLight = theme === "light";

  // Use a crosshair while drawing shapes or freehand strokes.
  const cursorClass =
    activeTool === "select"
      ? "cursor-default"
      : activeTool === "hand"
        ? "cursor-grab"
        : activeTool === "text"
          ? "cursor-text"
          : activeTool === "eraser"
            ? "cursor-cell"
            : "cursor-crosshair";

  const drawingRef = useRef({
    id: null,
    type: null,
    startPoint: null,
    points: [],
  });

  const handlePointerDown = useCallback(
    (event) => {
      if (event.button !== 0) return;
      if (!event.target.closest(".react-flow__pane")) return;

      const isPen = activeTool === "pen";
      const isShape = SUPPORTED_SHAPES.includes(activeTool);
      const isText = activeTool === "text";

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
              textColor: isLight ? "#0f172a" : "#ffffff",
              fontSize: 16,
              fontFamily: "Arial",
              fontWeight: "400",
              opacity: 1,
              textAlign: "left",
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

      const fillColor = isLight
        ? mode === "sketch"
          ? "#fef3c7"
          : "#ffffff"
        : mode === "sketch"
          ? "#334155"
          : "#1e293b";

      const strokeColor = isLight
        ? mode === "sketch"
          ? "#334155"
          : "#64748b"
        : mode === "sketch"
          ? "#cbd5e1"
          : "#a78bfa";

      const isLineTool = activeTool === "line" || activeTool === "arrow";

      setNodes((currentNodes) => [
        ...currentNodes,
        {
          id,
          type: "shape",
          position,
          data: {
            shape: activeTool,
            mode,
            fillColor: isLineTool ? "transparent" : fillColor,
            strokeColor,
            strokeWidth: 2,
            reverseX: false,
            reverseY: false,
            textColor: isLight ? "#0f172a" : "#ffffff",
          },
          style: {
            width: 1,
            height: 1,
            minWidth: 0,
            minHeight: 0,
            background: "transparent",
            border: "none",
          },
        },
      ]);
    },
    [activeTool, mode, screenToFlowPosition, setNodes, setActiveTool, isLight],
  );

  const handlePointerMove = useCallback(
    (event) => {
      const drawing = drawingRef.current;

      if (!drawing.id) return;

      const currentPoint = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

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
                data: {
                  ...node.data,
                  reverseX: currentPoint.x < start.x,
                  reverseY: currentPoint.y < start.y,
                },
                style: {
                  width,
                  height,
                  minWidth: 0,
                  minHeight: 0,
                  background: "transparent",
                  border: "none",
                },
              }
            : node,
        ),
      );
    },
    [screenToFlowPosition, setNodes],
  );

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
      className={`relative h-full w-full min-h-0 min-w-0 flex-1 overflow-hidden ${cursorClass} ${
        isLight ? "bg-[#f8fafc]" : "bg-[#111318]"
      }`}
      style={
        activeTool === "pen"
          ? {
              cursor:
                'url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2232%22 height=%2232%22 viewBox=%220 0 32 32%22%3E%3Cpath d=%22M5 25.5 7.2 18 21.5 3.7a2.8 2.8 0 0 1 4 0l2.8 2.8a2.8 2.8 0 0 1 0 4L14 24.8 6.5 27z%22 fill=%22%23f8fafc%22 stroke=%22%23111827%22 stroke-width=%222%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22m19.5 5.7 6.8 6.8M7.2 18l6.8 6.8%22 stroke=%22%23111827%22 stroke-width=%221.6%22/%3E%3Cpath d=%22m5 25.5 1.5 1.5 1.5-2.2z%22 fill=%22%23111827%22/%3E%3C/svg%3E") 5 27, crosshair',
            }
          : undefined
      }
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onSelectionChange={onSelectionChange}
        nodesDraggable={activeTool === "select"}
        elementsSelectable={activeTool === "select"}
        nodesConnectable={activeTool === "select"}
        edgesFocusable
        edgesReconnectable
        panOnDrag={activeTool === "hand"}
        panOnScroll
        zoomOnScroll
        defaultViewport={{ x: 0, y: 0, zoom: 1 }}
        style={{
          width: "100%",
          height: "100%",
          background: isLight ? "#f8fafc" : "#111318",
        }}
      >
        <Background
          variant="dots"
          gap={22}
          size={1}
          color={isLight ? "#cbd5e1" : "#343944"}
        />
      </ReactFlow>

      <div className="pointer-events-none absolute left-5 top-5 z-10">
        <p
          className={`text-xs ${isLight ? "text-slate-500" : "text-slate-400"}`}
        >
          Untitled Board
        </p>
      </div>

      <div className="pointer-events-none absolute bottom-5 left-5 z-10">
        <p
          className={`text-xs ${isLight ? "text-slate-500" : "text-slate-400"}`}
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
