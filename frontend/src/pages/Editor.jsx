import { useCallback, useEffect, useRef, useState } from "react";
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

const HISTORY_LIMIT = 100;
const HISTORY_DELAY = 250;

function getInitialTheme() {
  try {
    return localStorage.getItem("flow-pen-theme") === "light"
      ? "light"
      : "dark";
  } catch {
    return "dark";
  }
}

function edgeMarkers(direction, color) {
  return {
    markerStart:
      direction === "start" || direction === "both"
        ? { type: MarkerType.ArrowClosed, color }
        : undefined,
    markerEnd:
      direction === "end" || direction === "both"
        ? { type: MarkerType.ArrowClosed, color }
        : undefined,
  };
}

function createSnapshot(nodes, edges) {
  const cleanNodes = nodes.map((node) => ({
    ...node,
    selected: false,
    dragging: false,
  }));

  const cleanEdges = edges.map((edge) => ({
    ...edge,
    selected: false,
  }));

  return JSON.parse(JSON.stringify({ nodes: cleanNodes, edges: cleanEdges }));
}

function Editor() {
  const [mode, setMode] = useState("clean");
  const [theme, setTheme] = useState(getInitialTheme);
  const [activeTool, setActiveTool] = useState("select");

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [selectedNodeIds, setSelectedNodeIds] = useState([]);
  const [selectedEdgeId, setSelectedEdgeId] = useState(null);

  // Copy and paste clipboard
  const clipboardRef = useRef({
    nodes: [],
    edges: [],
  });

  const pasteCountRef = useRef(0);

  // History
  const historyRef = useRef([]);
  const historyIndexRef = useRef(-1);
  const pendingSnapshotRef = useRef(null);
  const historyTimerRef = useRef(null);
  const applyingHistoryRef = useRef(false);

  const [historyState, setHistoryState] = useState({
    canUndo: false,
    canRedo: false,
  });

  const { canUndo, canRedo } = historyState;

  const selectedNode = nodes.find((node) => node.id === selectedNodeId) || null;

  const selectedEdge = edges.find((edge) => edge.id === selectedEdgeId) || null;

  // Add a completed snapshot to history.
  const commitSnapshot = useCallback((snapshot) => {
    if (!snapshot) return;

    const history = historyRef.current;
    const currentIndex = historyIndexRef.current;
    const current = history[currentIndex];

    if (JSON.stringify(current) === JSON.stringify(snapshot)) return;

    const nextHistory = history.slice(0, currentIndex + 1);
    nextHistory.push(snapshot);

    if (nextHistory.length > HISTORY_LIMIT) {
      nextHistory.shift();
    }

    historyRef.current = nextHistory;
    historyIndexRef.current = nextHistory.length - 1;

    setHistoryState({
      canUndo: historyIndexRef.current > 0,
      canRedo: false,
    });
  }, []);

  // Track canvas changes.
  useEffect(() => {
    const snapshot = createSnapshot(nodes, edges);

    if (applyingHistoryRef.current) {
      applyingHistoryRef.current = false;
      pendingSnapshotRef.current = null;
      return;
    }

    if (historyRef.current.length === 0) {
      historyRef.current = [snapshot];
      historyIndexRef.current = 0;

      setHistoryState({
        canUndo: false,
        canRedo: false,
      });

      return;
    }

    pendingSnapshotRef.current = snapshot;

    if (historyTimerRef.current) {
      clearTimeout(historyTimerRef.current);
    }

    historyTimerRef.current = setTimeout(() => {
      commitSnapshot(pendingSnapshotRef.current);
      pendingSnapshotRef.current = null;
      historyTimerRef.current = null;
    }, HISTORY_DELAY);

    return () => {
      if (historyTimerRef.current) {
        clearTimeout(historyTimerRef.current);
      }
    };
  }, [nodes, edges, commitSnapshot]);

  const flushPendingHistory = useCallback(() => {
    if (historyTimerRef.current) {
      clearTimeout(historyTimerRef.current);
      historyTimerRef.current = null;
    }

    if (pendingSnapshotRef.current) {
      commitSnapshot(pendingSnapshotRef.current);
      pendingSnapshotRef.current = null;
    }
  }, [commitSnapshot]);

  // Undo
  const undo = useCallback(() => {
    flushPendingHistory();

    const nextIndex = historyIndexRef.current - 1;
    if (nextIndex < 0) return;

    const snapshot = historyRef.current[nextIndex];

    historyIndexRef.current = nextIndex;
    applyingHistoryRef.current = true;

    setNodes(snapshot.nodes);
    setEdges(snapshot.edges);

    setSelectedNodeId(null);
    setSelectedNodeIds([]);
    setSelectedEdgeId(null);

    setHistoryState({
      canUndo: nextIndex > 0,
      canRedo: nextIndex < historyRef.current.length - 1,
    });
  }, [flushPendingHistory, setNodes, setEdges]);

  // Redo
  const redo = useCallback(() => {
    flushPendingHistory();

    const nextIndex = historyIndexRef.current + 1;
    if (nextIndex >= historyRef.current.length) return;

    const snapshot = historyRef.current[nextIndex];

    historyIndexRef.current = nextIndex;
    applyingHistoryRef.current = true;

    setNodes(snapshot.nodes);
    setEdges(snapshot.edges);

    setSelectedNodeId(null);
    setSelectedNodeIds([]);
    setSelectedEdgeId(null);

    setHistoryState({
      canUndo: nextIndex > 0,
      canRedo: nextIndex < historyRef.current.length - 1,
    });
  }, [flushPendingHistory, setNodes, setEdges]);

  // Copy selected nodes and their internal connectors.
  const copySelected = useCallback(() => {
    const selected = nodes.filter(
      (node) => selectedNodeIds.includes(node.id) || node.selected,
    );

    if (selected.length === 0) return;

    const selectedIds = new Set(selected.map((node) => node.id));

    const internalEdges = edges.filter(
      (edge) => selectedIds.has(edge.source) && selectedIds.has(edge.target),
    );

    clipboardRef.current = {
      nodes: JSON.parse(JSON.stringify(selected)),
      edges: JSON.parse(JSON.stringify(internalEdges)),
    };

    pasteCountRef.current = 0;
  }, [nodes, edges, selectedNodeIds]);

  // Paste copied nodes.
  const pasteCopied = useCallback(() => {
    const clipboard = clipboardRef.current;

    if (clipboard.nodes.length === 0) return;

    pasteCountRef.current += 1;

    const offset = 30 * pasteCountRef.current;
    const idMap = new Map();

    clipboard.nodes.forEach((node) => {
      idMap.set(node.id, crypto.randomUUID());
    });

    const pastedNodes = clipboard.nodes.map((node) => ({
      ...node,
      id: idMap.get(node.id),
      position: {
        ...node.position,
        x: node.position.x + offset,
        y: node.position.y + offset,
      },
      selected: true,
      dragging: false,
    }));

    const pastedEdges = clipboard.edges.map((edge) => ({
      ...edge,
      id: crypto.randomUUID(),
      source: idMap.get(edge.source),
      target: idMap.get(edge.target),
      selected: false,
    }));

    setNodes((current) => [
      ...current.map((node) => ({
        ...node,
        selected: false,
      })),
      ...pastedNodes,
    ]);

    setEdges((current) => [
      ...current.map((edge) => ({
        ...edge,
        selected: false,
      })),
      ...pastedEdges,
    ]);

    const newIds = pastedNodes.map((node) => node.id);

    setSelectedNodeIds(newIds);
    setSelectedNodeId(newIds[0] || null);
    setSelectedEdgeId(null);
  }, [setNodes, setEdges]);

  // Duplicate selected nodes.
  const duplicateSelected = useCallback(() => {
    copySelected();
    pasteCopied();
  }, [copySelected, pasteCopied]);

  // Keyboard shortcuts.
  useEffect(() => {
    const handleKeyDown = (event) => {
      const isModifierPressed = event.ctrlKey || event.metaKey;
      if (!isModifierPressed) return;

      const target = event.target;

      const isEditing =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

      if (isEditing) return;

      const key = event.key.toLowerCase();

      if (key === "z") {
        event.preventDefault();
        event.shiftKey ? redo() : undo();
        return;
      }

      if (key === "y") {
        event.preventDefault();
        redo();
        return;
      }

      if (key === "c") {
        event.preventDefault();
        copySelected();
        return;
      }

      if (key === "v") {
        event.preventDefault();
        pasteCopied();
        return;
      }

      if (key === "d") {
        event.preventDefault();
        duplicateSelected();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [undo, redo, copySelected, pasteCopied, duplicateSelected]);

  const handleThemeChange = useCallback((nextTheme) => {
    setTheme(nextTheme);

    try {
      localStorage.setItem("flow-pen-theme", nextTheme);
    } catch {
      // Local storage may be unavailable.
    }
  }, []);

  // Create connector.
  const onConnect = useCallback(
    (connection) => {
      const stroke = mode === "sketch" ? "#cbd5e1" : "#a78bfa";
      const arrowDirection = "end";

      setEdges((current) =>
        addEdge(
          {
            ...connection,
            id: crypto.randomUUID(),
            type: "smoothstep",
            animated: false,
            data: {
              connectorStyle: "stepped",
              arrowDirection,
            },
            style: {
              stroke,
              strokeWidth: 2,
            },
            ...edgeMarkers(arrowDirection, stroke),
          },
          current,
        ),
      );
    },
    [setEdges, mode],
  );

  // Update selected node.
  const updateSelectedNode = useCallback(
    (updates) => {
      if (!selectedNodeId) return;

      setNodes((current) =>
        current.map((node) =>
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

  // Update selected connector.
  const updateSelectedEdge = useCallback(
    (updates) => {
      if (!selectedEdgeId) return;

      setEdges((current) =>
        current.map((edge) => {
          if (edge.id !== selectedEdgeId) return edge;

          const data = {
            ...edge.data,
            ...updates,
          };

          const style = {
            ...edge.style,
            ...(updates.strokeColor ? { stroke: updates.strokeColor } : {}),
            ...(updates.strokeWidth !== undefined
              ? { strokeWidth: updates.strokeWidth }
              : {}),
          };

          const type =
            updates.connectorStyle === "straight"
              ? "straight"
              : updates.connectorStyle === "curved"
                ? "default"
                : updates.connectorStyle === "stepped"
                  ? "smoothstep"
                  : edge.type;

          const color = style.stroke || "#a78bfa";

          return {
            ...edge,
            type,
            data,
            style,
            ...edgeMarkers(data.arrowDirection || "end", color),
          };
        }),
      );
    },
    [selectedEdgeId, setEdges],
  );

  // Delete selected node and its connected edges.
  const deleteSelectedNode = useCallback(() => {
    if (!selectedNodeId) return;

    setNodes((current) => current.filter((node) => node.id !== selectedNodeId));

    setEdges((current) =>
      current.filter(
        (edge) =>
          edge.source !== selectedNodeId && edge.target !== selectedNodeId,
      ),
    );

    setSelectedNodeId(null);
    setSelectedNodeIds((current) =>
      current.filter((id) => id !== selectedNodeId),
    );
    setSelectedEdgeId(null);
  }, [selectedNodeId, setNodes, setEdges]);

  // Delete selected edge.
  const deleteSelectedEdge = useCallback(() => {
    if (!selectedEdgeId) return;

    setEdges((current) => current.filter((edge) => edge.id !== selectedEdgeId));

    setSelectedEdgeId(null);
  }, [selectedEdgeId, setEdges]);

  // Keep the React Flow selection callback stable and avoid state updates
  // when the selected IDs have not actually changed.
  const handleSelectionChange = useCallback(
    ({ nodes: selectedNodes, edges: selectedEdges }) => {
      const ids = selectedNodes.map((node) => node.id);
      const edgeId = selectedEdges[0]?.id || null;

      setSelectedNodeIds((previous) => {
        if (
          previous.length === ids.length &&
          previous.every((id, index) => id === ids[index])
        ) {
          return previous;
        }

        return ids;
      });

      setSelectedNodeId((previous) =>
        previous === (ids[0] || null) ? previous : ids[0] || null,
      );

      setSelectedEdgeId((previous) =>
        previous === edgeId ? previous : edgeId,
      );
    },
    [],
  );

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
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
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
          onSelectionChange={handleSelectionChange}
        />

        <PropertiesPanel
          theme={theme}
          selectedNode={selectedNode}
          selectedEdge={selectedEdge}
          updateSelectedNode={updateSelectedNode}
          updateSelectedEdge={updateSelectedEdge}
          deleteSelectedNode={deleteSelectedNode}
          deleteSelectedEdge={deleteSelectedEdge}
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
