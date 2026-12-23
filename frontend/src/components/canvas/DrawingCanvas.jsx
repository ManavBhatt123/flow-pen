import { useCallback, useEffect, useRef, useState } from "react";

import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  useReactFlow,
  getNodesBounds,
  getViewportForBounds,
} from "@xyflow/react";

import { toPng } from "html-to-image";
import { Minus, Plus, Maximize2, Grid3X3 } from "lucide-react";

import "@xyflow/react/dist/style.css";

import ShapeNode from "../shapes/ShapeNode";
import FreehandNode from "../shapes/FreehandNode";
import TextNode from "../shapes/TextNode";
import ImageNode from "../shapes/ImageNode";

const nodeTypes = {
  shape: ShapeNode,
  freehand: FreehandNode,
  text: TextNode,
  image: ImageNode,
};

const SUPPORTED_SHAPES = [
  "rectangle",
  "circle",
  "diamond",
  "database",
  "line",
  "arrow",
];

function getShapeColors(theme, mode, shape) {
  const isLight = theme === "light";
  const isLineTool = shape === "line" || shape === "arrow";

  const fillColor = isLight
    ? mode === "sketch"
      ? "#fef3c7"
      : "#ffffff"
    : mode === "sketch"
      ? "rgba(203, 213, 225, 0.09)"
      : "rgba(167, 139, 250, 0.10)";

  const strokeColor = isLight
    ? mode === "sketch"
      ? "#334155"
      : "#64748b"
    : mode === "sketch"
      ? "#cbd5e1"
      : "#a78bfa";

  return {
    fillColor: isLineTool ? "transparent" : fillColor,
    strokeColor,
    textColor: isLight ? "#0f172a" : "#ffffff",
  };
}

function CanvasWorkspace({
  mode,
  theme,
  activeTool,
  setActiveTool,
  penColor,
  nodes,
  setNodes,
  onNodesChange,
  edges,
  onEdgesChange,
  onConnect,
  onSelectionChange,
  onExportReady,
}) {
  const {
    screenToFlowPosition,
    getNodes,
    getViewport,
    setViewport,
    zoomIn,
    zoomOut,
    fitView,
  } = useReactFlow();
  const [zoomPercent, setZoomPercent] = useState(100);
  const [zoomInput, setZoomInput] = useState("100");
  const [showGrid, setShowGrid] = useState(true);

  const applyZoomInput = useCallback(() => {
    const parsed = Number.parseInt(zoomInput, 10);
    if (!Number.isFinite(parsed)) {
      setZoomInput(String(zoomPercent));
      return;
    }

    // Keep manual zoom within the same practical range as the canvas controls.
    const nextPercent = Math.min(400, Math.max(10, parsed));
    const viewport = getViewport();
    setViewport({ ...viewport, zoom: nextPercent / 100 }, { duration: 150 });
    setZoomPercent(nextPercent);
    setZoomInput(String(nextPercent));
  }, [zoomInput, zoomPercent, getViewport, setViewport]);

  const isLight = theme === "light";

  // Keep existing shapes in sync when the canvas theme changes.
  useEffect(() => {
    setNodes((currentNodes) => {
      let changed = false;
      const nextNodes = currentNodes.map((node) => {
        if (node.type !== "shape") return node;
        const colors = getShapeColors(
          theme,
          node.data?.mode || mode,
          node.data?.shape,
        );
        if (
          node.data?.theme === theme &&
          node.data?.fillColor === colors.fillColor &&
          node.data?.strokeColor === colors.strokeColor &&
          node.data?.textColor === colors.textColor
        )
          return node;
        changed = true;
        return {
          ...node,
          data: { ...node.data, ...colors, theme },
        };
      });
      return changed ? nextNodes : currentNodes;
    });
  }, [theme, mode, setNodes]);

  const cursorClass =
    activeTool === "select"
      ? "cursor-default"
      : activeTool === "hand"
        ? "cursor-grab"
        : activeTool === "text"
          ? "cursor-text"
          : activeTool === "eraser"
            ? "cursor-cell"
            : activeTool === "image"
              ? "cursor-copy"
              : "cursor-crosshair";

  const [laserTrail, setLaserTrail] = useState(null);
  const laserTimerRef = useRef(null);
  const isErasingRef = useRef(false);
  const imageInputRef = useRef(null);
  const eventCanvasRef = useRef(null);

  const addImageFiles = useCallback(
    (files, clientPoint) => {
      const imageFiles = Array.from(files || []).filter((file) =>
        [
          "image/png",
          "image/jpeg",
          "image/webp",
          "image/svg+xml",
          "image/gif",
        ].includes(file.type),
      );
      if (imageFiles.length === 0) return;

      const bounds = eventCanvasRef.current?.getBoundingClientRect();
      const fallbackPoint = bounds
        ? {
            x: bounds.left + bounds.width / 2,
            y: bounds.top + bounds.height / 2,
          }
        : { x: 400, y: 300 };
      const screenPoint = clientPoint || fallbackPoint;

      imageFiles.forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result !== "string") return;
          const position = screenToFlowPosition({
            x: screenPoint.x + index * 24,
            y: screenPoint.y + index * 24,
          });
          const id = crypto.randomUUID();
          const image = new Image();
          image.onload = () => {
            const maxWidth = 480;
            const maxHeight = 360;
            const scale = Math.min(
              1,
              maxWidth / image.width,
              maxHeight / image.height,
            );
            const width = Math.max(80, Math.round(image.width * scale));
            const height = Math.max(60, Math.round(image.height * scale));

            setNodes((currentNodes) => [
              ...currentNodes.map((node) => ({ ...node, selected: false })),
              {
                id,
                type: "image",
                position,
                data: {
                  src: reader.result,
                  fileName: file.name,
                  naturalWidth: image.width,
                  naturalHeight: image.height,
                },
                style: {
                  width,
                  height,
                  padding: 0,
                  border: "none",
                  background: "transparent",
                },
                selected: true,
              },
            ]);
            setActiveTool("select");
          };
          image.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
    },
    [screenToFlowPosition, setNodes, setActiveTool],
  );

  useEffect(() => {
    if (activeTool === "image") {
      imageInputRef.current?.click();
    }
  }, [activeTool]);

  // Export the complete React Flow canvas as a PNG.
  const exportCanvas = useCallback(
    async (transparent = false) => {
      const flowElement = eventCanvasRef.current?.querySelector(".react-flow");
      if (!flowElement) return;

      const currentNodes = getNodes();
      const originalViewport = getViewport();
      const originalBackground = flowElement.style.background;

      try {
        if (currentNodes.length > 0) {
          const bounds = getNodesBounds(currentNodes);

          if (bounds.width > 0 && bounds.height > 0) {
            const fittedViewport = getViewportForBounds(
              bounds,
              flowElement.clientWidth,
              flowElement.clientHeight,
              0.1,
              2,
              0.15,
            );

            await setViewport(fittedViewport);
          }
        }

        if (transparent) {
          flowElement.style.background = "transparent";
        }

        // Wait for React Flow to render the fitted viewport.
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );

        const dataUrl = await toPng(flowElement, {
          pixelRatio: 2,
          cacheBust: true,
          backgroundColor: transparent
            ? "transparent"
            : isLight
              ? "#f8fafc"
              : "#111318",
          filter: (element) => {
            const excludedClasses = [
              "react-flow__resize-control",
              "react-flow__handle",
              "react-flow__edgeupdater",
              "react-flow__selection",
            ];

            if (
              excludedClasses.some((className) =>
                element.classList?.contains(className),
              )
            ) {
              return false;
            }

            if (
              transparent &&
              element.classList?.contains("react-flow__background")
            ) {
              return false;
            }

            return true;
          },
        });

        const link = document.createElement("a");
        link.download = transparent
          ? "flow-pen-transparent.png"
          : "flow-pen.png";
        link.href = dataUrl;
        link.click();
      } catch (error) {
        console.error("Canvas export failed:", error);
        window.alert("Unable to export the canvas. Please try again.");
      } finally {
        flowElement.style.background = originalBackground;
        await setViewport(originalViewport);
      }
    },
    [getNodes, getViewport, setViewport, isLight],
  );

  useEffect(() => {
    onExportReady?.(exportCanvas);

    return () => onExportReady?.(null);
  }, [exportCanvas, onExportReady]);

  const eraseNode = useCallback(
    (nodeId) => {
      setNodes((currentNodes) =>
        currentNodes.filter((node) => node.id !== nodeId),
      );
    },
    [setNodes],
  );

  useEffect(
    () => () => {
      if (laserTimerRef.current) clearTimeout(laserTimerRef.current);
    },
    [],
  );

  const drawingRef = useRef({
    id: null,
    type: null,
    startPoint: null,
    points: [],
  });

  const handlePointerDown = useCallback(
    (event) => {
      if (event.button !== 0) return;

      if (activeTool === "eraser") {
        isErasingRef.current = true;
        event.preventDefault();
        return;
      }

      if (!event.target.closest(".react-flow__pane")) return;

      if (activeTool === "laser") {
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        if (laserTimerRef.current) clearTimeout(laserTimerRef.current);
        const bounds = event.currentTarget.getBoundingClientRect();
        const point = {
          x: event.clientX - bounds.left,
          y: event.clientY - bounds.top,
        };
        drawingRef.current = {
          id: "laser",
          type: "laser",
          startPoint: null,
          points: [point],
        };
        setLaserTrail({ points: [point], fading: false });
        return;
      }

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
              color: penColor || (mode === "sketch" ? "#334155" : "#a78bfa"),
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

      const colors = getShapeColors(theme, mode, activeTool);
      setNodes((currentNodes) => [
        ...currentNodes,
        {
          id,
          type: "shape",
          position,
          data: {
            shape: activeTool,
            mode,
            theme,
            ...colors,
            strokeWidth: 2,
            reverseX: false,
            reverseY: false,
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
    [
      activeTool,
      mode,
      theme,
      penColor,
      screenToFlowPosition,
      setNodes,
      setActiveTool,
      isLight,
    ],
  );

  const handlePointerMove = useCallback(
    (event) => {
      const drawing = drawingRef.current;
      if (!drawing.id) return;

      if (drawing.type === "laser") {
        const bounds = event.currentTarget.getBoundingClientRect();
        const point = {
          x: event.clientX - bounds.left,
          y: event.clientY - bounds.top,
        };
        drawing.points.push(point);
        setLaserTrail({ points: [...drawing.points], fading: false });
        return;
      }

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
                  position: { x: minX - padding, y: minY - padding },
                  data: { ...node.data, points: localPoints, width, height },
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
        currentNodes.filter(
          (node) =>
            node.id !== id ||
            (Number(node.style?.width || 0) >= 5 &&
              Number(node.style?.height || 0) >= 5),
        ),
      );
      setActiveTool("select");
    }
    if (type === "pen" && points.length < 2) {
      setNodes((currentNodes) => currentNodes.filter((node) => node.id !== id));
    }
    drawingRef.current = { id: null, type: null, startPoint: null, points: [] };
  }, [setNodes, setActiveTool]);

  const handlePointerUp = useCallback(
    (event) => {
      if (drawingRef.current.type === "laser") {
        drawingRef.current = {
          id: null,
          type: null,
          startPoint: null,
          points: [],
        };
        setLaserTrail((current) =>
          current ? { ...current, fading: true } : null,
        );
        laserTimerRef.current = setTimeout(() => setLaserTrail(null), 3200);
      } else if (drawingRef.current.id) {
        finishDrawing();
      }
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    },
    [finishDrawing],
  );

  const handlePointerCancel = useCallback(() => {
    if (drawingRef.current.type === "laser") {
      drawingRef.current = {
        id: null,
        type: null,
        startPoint: null,
        points: [],
      };
      setLaserTrail((current) =>
        current ? { ...current, fading: true } : null,
      );
      laserTimerRef.current = setTimeout(() => setLaserTrail(null), 3200);
      return;
    }
    isErasingRef.current = false;
    finishDrawing();
  }, [finishDrawing]);

  const handleNodeClick = useCallback(
    (event, node) => {
      if (activeTool !== "eraser") return;
      event.preventDefault();
      event.stopPropagation();
      eraseNode(node.id);
    },
    [activeTool, eraseNode],
  );

  const handleNodeMouseEnter = useCallback(
    (event, node) => {
      if (
        activeTool !== "eraser" ||
        !isErasingRef.current ||
        !(event.buttons & 1)
      )
        return;
      eraseNode(node.id);
    },
    [activeTool, eraseNode],
  );

  const handleEdgeClick = useCallback(
    (event, edge) => {
      if (activeTool !== "eraser") return;
      event.preventDefault();
      event.stopPropagation();
      onEdgesChange([{ type: "remove", id: edge.id }]);
    },
    [activeTool, onEdgesChange],
  );

  const handleEdgeMouseEnter = useCallback(
    (event, edge) => {
      if (
        activeTool !== "eraser" ||
        !isErasingRef.current ||
        !(event.buttons & 1)
      )
        return;
      onEdgesChange([{ type: "remove", id: edge.id }]);
    },
    [activeTool, onEdgesChange],
  );

  const handleCanvasPointerUp = useCallback(
    (event) => {
      isErasingRef.current = false;
      handlePointerUp(event);
    },
    [handlePointerUp],
  );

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
      onPointerUp={handleCanvasPointerUp}
      onPointerCancel={handlePointerCancel}
      ref={eventCanvasRef}
      onDragOver={(event) => {
        if (Array.from(event.dataTransfer?.types || []).includes("Files")) {
          event.preventDefault();
        }
      }}
      onDrop={(event) => {
        const files = Array.from(event.dataTransfer?.files || []);
        if (files.length) {
          event.preventDefault();
          addImageFiles(files, { x: event.clientX, y: event.clientY });
        }
      }}
      onPaste={(event) => {
        const files = Array.from(event.clipboardData?.items || [])
          .filter((item) => item.kind === "file")
          .map((item) => item.getAsFile())
          .filter(Boolean);
        if (files.length) {
          event.preventDefault();
          addImageFiles(files);
        }
      }}
    >
      <input
        ref={imageInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
        multiple
        className="hidden"
        onChange={(event) => {
          addImageFiles(event.target.files);
          event.target.value = "";
        }}
      />

      {laserTrail && laserTrail.points.length > 0 && (
        <svg
          className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
          aria-hidden="true"
          style={{
            opacity: laserTrail.fading ? 0 : 1,
            transition: laserTrail.fading ? "opacity 2.5s ease-out" : "none",
          }}
        >
          <polyline
            points={laserTrail.points
              .map((point) => `${point.x},${point.y}`)
              .join(" ")}
            fill="none"
            stroke="#ff2638"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              filter:
                "drop-shadow(0 0 4px #ff2638) drop-shadow(0 0 9px rgba(255,38,56,0.9))",
            }}
          />
        </svg>
      )}

      <ReactFlow
        proOptions={{ hideAttribution: true }}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onSelectionChange={onSelectionChange}
        onNodeClick={handleNodeClick}
        onNodeMouseEnter={handleNodeMouseEnter}
        onEdgeClick={handleEdgeClick}
        onEdgeMouseEnter={handleEdgeMouseEnter}
        nodesDraggable={activeTool === "select"}
        elementsSelectable={activeTool === "select"}
        nodesConnectable={activeTool === "select"}
        edgesFocusable
        edgesReconnectable
        panOnDrag={activeTool === "hand"}
        panOnScroll
        zoomOnScroll
        defaultViewport={{ x: 0, y: 0, zoom: 1 }}
        onMove={(_, viewport) => {
          const nextPercent = Math.round(viewport.zoom * 100);
          setZoomPercent(nextPercent);
          setZoomInput(String(nextPercent));
        }}
        minZoom={0.1}
        maxZoom={4}
        style={{
          width: "100%",
          height: "100%",
          background: isLight ? "#f8fafc" : "#111318",
        }}
      >
        {showGrid && (
          <Background
            variant="dots"
            gap={22}
            size={1}
            color={isLight ? "#cbd5e1" : "#343944"}
          />
        )}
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
          Flow Pen Canvas
        </p>
      </div>

      <div
        className={`absolute right-4 top-4 z-20 flex items-center gap-1 rounded-xl border p-1 shadow-lg ${
          isLight
            ? "border-slate-200 bg-white/95 text-slate-700"
            : "border-slate-700 bg-[#151a2b]/95 text-slate-200"
        }`}
      >
        <button
          type="button"
          title="Zoom out"
          aria-label="Zoom out"
          onClick={() => zoomOut({ duration: 150 })}
          className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
            isLight ? "hover:bg-slate-100" : "hover:bg-slate-800"
          }`}
        >
          <Minus size={16} />
        </button>

        <div className="flex items-center gap-0.5">
          <input
            type="number"
            min="10"
            max="400"
            step="1"
            value={zoomInput}
            aria-label="Zoom percentage"
            title="Type a zoom percentage (10–400), then press Enter"
            onChange={(event) => setZoomInput(event.target.value)}
            onBlur={applyZoomInput}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                applyZoomInput();
                event.currentTarget.blur();
              }
              if (event.key === "Escape") {
                setZoomInput(String(zoomPercent));
                event.currentTarget.blur();
              }
            }}
            className={`h-7 w-12 rounded-md border-0 bg-transparent p-0 text-center text-xs font-medium tabular-nums outline-none focus:ring-1 ${
              isLight
                ? "text-slate-700 focus:ring-violet-500"
                : "text-slate-200 focus:ring-violet-400"
            }`}
          />
          <span className="text-xs">%</span>
        </div>

        <button
          type="button"
          title="Zoom in"
          aria-label="Zoom in"
          onClick={() => zoomIn({ duration: 150 })}
          className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
            isLight ? "hover:bg-slate-100" : "hover:bg-slate-800"
          }`}
        >
          <Plus size={16} />
        </button>

        <div
          className={`mx-1 h-5 w-px ${isLight ? "bg-slate-200" : "bg-slate-700"}`}
        />

        <button
          type="button"
          title={showGrid ? "Hide grid" : "Show grid"}
          aria-label={showGrid ? "Hide grid" : "Show grid"}
          aria-pressed={showGrid}
          onClick={() => setShowGrid((visible) => !visible)}
          className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
            showGrid
              ? isLight
                ? "bg-violet-50 text-violet-700 hover:bg-violet-100"
                : "bg-violet-500/15 text-violet-300 hover:bg-violet-500/25"
              : isLight
                ? "text-slate-500 hover:bg-slate-100"
                : "text-slate-400 hover:bg-slate-800"
          }`}
        >
          <Grid3X3 size={15} />
        </button>

        <button
          type="button"
          title="Fit drawing to screen"
          aria-label="Fit drawing to screen"
          onClick={() => fitView({ padding: 0.2, duration: 200 })}
          className={`flex h-8 items-center gap-2 rounded-lg px-2 text-xs transition ${
            isLight ? "hover:bg-slate-100" : "hover:bg-slate-800"
          }`}
        >
          <Maximize2 size={15} />
          <span>Fit</span>
        </button>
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
