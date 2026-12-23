import { useEffect, useRef, useState } from "react";
import { Handle, Position, NodeResizer, useReactFlow } from "@xyflow/react";
import rough from "roughjs/bundled/rough.esm.js";

const COLOR_PALETTE = [
  "#ffffff",
  "#cbd5e1",
  "#64748b",
  "#334155",
  "#fca5a5",
  "#fb923c",
  "#facc15",
  "#86efac",
  "#67e8f9",
  "#93c5fd",
  "#a78bfa",
  "#f0abfc",
];

function ShapeNode({ id, data, selected }) {
  const { setNodes } = useReactFlow();
  const isSketch = data.mode === "sketch";
  const isDiamond = data.shape === "diamond";
  const isCircle = data.shape === "circle";
  const isDatabase = data.shape === "database";
  const isLine = data.shape === "line";
  const isArrow = data.shape === "arrow";
  const isConnector = isLine || isArrow;
  const canConnect = !isConnector;
  const isLocked = Boolean(data.locked);

  const nodeRef = useRef(null);
  const [nodeSize, setNodeSize] = useState({ width: 100, height: 100 });
  const [roughMarkup, setRoughMarkup] = useState("");
  const [colorTarget, setColorTarget] = useState("stroke");

  // Use the actual React Flow node dimensions so sketch geometry redraws
  // at its real size after every resize instead of stretching a 100x100 SVG.
  const width = Math.max(1, nodeSize.width);
  const height = Math.max(1, nodeSize.height);
  const fillColor = data.fillColor || (isSketch ? "#fef3c7" : "#1e293b");
  const strokeColor = data.strokeColor || (isSketch ? "#334155" : "#a78bfa");
  const strokeWidth = data.strokeWidth ?? 2;
  const textColor = data.textColor || (isSketch ? "#0f172a" : "#ffffff");

  const updateData = (patch) => {
    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        node.id === id ? { ...node, data: { ...node.data, ...patch } } : node,
      ),
    );
  };

  const chooseColor = (color) => {
    updateData(
      colorTarget === "fill" && !isConnector
        ? { fillColor: color }
        : { strokeColor: color },
    );
  };

  const changeLayer = (direction) => {
    setNodes((currentNodes) => {
      const values = currentNodes
        .filter((node) => node.id !== id)
        .map((node) => Number(node.zIndex || 0));
      const current = currentNodes.find((node) => node.id === id);
      if (!current) return currentNodes;
      const nextZ =
        direction === "front"
          ? Math.max(0, ...values) + 1
          : Math.min(0, ...values) - 1;
      return currentNodes.map((node) =>
        node.id === id ? { ...node, zIndex: nextZ } : node,
      );
    });
  };

  const toggleLock = () => {
    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        node.id === id
          ? {
              ...node,
              draggable: isLocked,
              selectable: true,
              data: { ...node.data, locked: !isLocked },
            }
          : node,
      ),
    );
  };

  const deleteShape = () => {
    setNodes((currentNodes) => currentNodes.filter((node) => node.id !== id));
  };

  useEffect(() => {
    if (!nodeRef.current) return;
    const element = nodeRef.current;
    const updateSize = () => {
      const rect = element.getBoundingClientRect();
      const nextWidth = Math.max(1, rect.width);
      const nextHeight = Math.max(1, rect.height);
      setNodeSize((current) =>
        Math.abs(current.width - nextWidth) < 0.5 &&
        Math.abs(current.height - nextHeight) < 0.5
          ? current
          : { width: nextWidth, height: nextHeight },
      );
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isSketch || isConnector || !nodeRef.current) {
      setRoughMarkup("");
      return;
    }

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    svg.setAttribute("width", String(width));
    svg.setAttribute("height", String(height));
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    const rc = rough.svg(svg);
    const inset = Math.max(strokeWidth + 2, 3);
    const w = Math.max(1, width - inset * 2);
    const h = Math.max(1, height - inset * 2);
    const options = {
      stroke: strokeColor,
      strokeWidth,
      fill: fillColor,
      fillStyle: "solid",
      roughness: 1.25,
      bowing: 1.1,
      seed: 7,
    };

    let drawing;
    if (isCircle) {
      drawing = rc.ellipse(width / 2, height / 2, w, h, options);
    } else if (isDiamond) {
      drawing = rc.polygon(
        [
          [width / 2, inset],
          [width - inset, height / 2],
          [width / 2, height - inset],
          [inset, height / 2],
        ],
        options,
      );
    } else if (isDatabase) {
      drawing = rc.path(
        `M ${inset} ${height * 0.2} C ${inset} ${height * 0.02}, ${width - inset} ${height * 0.02}, ${width - inset} ${height * 0.2} L ${width - inset} ${height * 0.8} C ${width - inset} ${height * 0.98}, ${inset} ${height * 0.98}, ${inset} ${height * 0.8} Z`,
        options,
      );
    } else {
      drawing = rc.rectangle(inset, inset, w, h, options);
    }
    svg.appendChild(drawing);

    if (isDatabase) {
      svg.appendChild(
        rc.path(
          `M ${inset} ${height * 0.2} C ${inset} ${height * 0.38}, ${width - inset} ${height * 0.38}, ${width - inset} ${height * 0.2}`,
          { stroke: strokeColor, strokeWidth, roughness: 1.1, seed: 11 },
        ),
      );
      svg.appendChild(
        rc.path(
          `M ${inset} ${height * 0.5} C ${inset} ${height * 0.68}, ${width - inset} ${height * 0.68}, ${width - inset} ${height * 0.5}`,
          { stroke: strokeColor, strokeWidth, roughness: 1.1, seed: 13 },
        ),
      );
    }
    setRoughMarkup(svg.outerHTML);
  }, [
    isSketch,
    isConnector,
    isCircle,
    isDiamond,
    isDatabase,
    width,
    height,
    fillColor,
    strokeColor,
    strokeWidth,
  ]);

  const handleStyle = {
    width: 9,
    height: 9,
    border: `2px solid ${isLightColor(strokeColor) ? "#334155" : "#ffffff"}`,
    background: strokeColor,
    opacity: 0.95,
  };

  const x1 = data.reverseX ? nodeSize.width : 0;
  const y1 = data.reverseY ? nodeSize.height : 0;
  const x2 = data.reverseX ? 0 : nodeSize.width;
  const y2 = data.reverseY ? 0 : nodeSize.height;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lineLength = Math.hypot(dx, dy);
  const unitX = lineLength > 0 ? dx / lineLength : 1;
  const unitY = lineLength > 0 ? dy / lineLength : 0;
  const arrowHeadLength = Math.min(14, lineLength * 0.24);
  const arrowHeadHalfWidth = arrowHeadLength * 0.42;
  const baseX = x2 - unitX * arrowHeadLength;
  const baseY = y2 - unitY * arrowHeadLength;
  const perpendicularX = -unitY * arrowHeadHalfWidth;
  const perpendicularY = unitX * arrowHeadHalfWidth;
  const arrowHeadPath = [
    `M ${x2} ${y2}`,
    `L ${baseX + perpendicularX} ${baseY + perpendicularY}`,
    `L ${baseX - perpendicularX} ${baseY - perpendicularY}`,
    "Z",
  ].join(" ");

  const cleanShapeClass = {
    rectangle: "rounded-sm",
    "rounded-rectangle": "rounded-xl",
    circle: "rounded-full",
    diamond: "",
  };

  const toolbarButton =
    "nodrag nopan inline-flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-xs text-slate-200 transition hover:bg-slate-700 focus:outline-none focus:ring-1 focus:ring-violet-400";

  return (
    <div
      ref={nodeRef}
      className="relative h-full w-full"
      style={{ minWidth: 0, minHeight: 0 }}
    >
      {selected && (
        <div
          className="nodrag nopan absolute bottom-[calc(100%+12px)] left-1/2 z-1000 flex w-max max-w-[min(92vw,560px)] -translate-x-1/2 flex-col gap-2 rounded-xl border border-slate-700 bg-slate-900 p-2 text-white shadow-2xl"
          onPointerDown={(event) => event.stopPropagation()}
          onMouseDown={(event) => event.stopPropagation()}
        >
          <div className="flex items-center gap-1">
            <button
              type="button"
              className={`${toolbarButton} ${colorTarget === "stroke" ? "bg-slate-700" : ""}`}
              onClick={() => setColorTarget("stroke")}
              title="Choose outline colour"
            >
              Outline
            </button>
            {!isConnector && (
              <button
                type="button"
                className={`${toolbarButton} ${colorTarget === "fill" ? "bg-slate-700" : ""}`}
                onClick={() => setColorTarget("fill")}
                title="Choose fill colour"
              >
                Fill
              </button>
            )}
            <span className="mx-1 h-5 w-px bg-slate-700" />
            <div
              className="flex items-center gap-1"
              aria-label="Colour palette"
            >
              {COLOR_PALETTE.map((color) => (
                <button
                  key={color}
                  type="button"
                  className="nodrag h-5 w-5 rounded-full border border-white/30 ring-offset-1 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-violet-400"
                  style={{ backgroundColor: color }}
                  onClick={() => chooseColor(color)}
                  title={`${colorTarget === "fill" ? "Fill" : "Outline"} ${color}`}
                  aria-label={`Set ${colorTarget} colour to ${color}`}
                />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-1 border-t border-slate-700 pt-2">
            <span className="px-1 text-[11px] text-slate-400">Stroke</span>
            {[1, 2, 3, 4, 6].map((size) => (
              <button
                key={size}
                type="button"
                className={`${toolbarButton} ${strokeWidth === size ? "bg-violet-600 text-white" : ""}`}
                onClick={() => updateData({ strokeWidth: size })}
                title={`Stroke width ${size}px`}
              >
                {size}
              </button>
            ))}
            <span className="mx-1 h-5 w-px bg-slate-700" />
            <button
              type="button"
              className={toolbarButton}
              onClick={() => changeLayer("front")}
              title="Bring to front"
            >
              Front
            </button>
            <button
              type="button"
              className={toolbarButton}
              onClick={() => changeLayer("back")}
              title="Send to back"
            >
              Back
            </button>
            <button
              type="button"
              className={toolbarButton}
              onClick={toggleLock}
              title={isLocked ? "Unlock shape" : "Lock shape"}
            >
              {isLocked ? "Unlock" : "Lock"}
            </button>
            <button
              type="button"
              className={`${toolbarButton} text-red-300 hover:bg-red-950`}
              onClick={deleteShape}
              title="Delete shape"
            >
              Delete
            </button>
          </div>
        </div>
      )}

      <NodeResizer
        isVisible={selected && !isLocked}
        minWidth={40}
        minHeight={40}
        keepAspectRatio={isCircle}
        color="#8b5cf6"
        lineStyle={{ borderWidth: 1 }}
        handleStyle={{
          width: 9,
          height: 9,
          borderRadius: 3,
          backgroundColor: "#ffffff",
          border: "1.5px solid #8b5cf6",
        }}
      />

      <div
        className={`relative flex h-full w-full items-center justify-center ${
          isDatabase || isConnector || isSketch
            ? ""
            : cleanShapeClass[data.shape] || ""
        } ${isDiamond && !isSketch ? "rotate-45 scale-75" : ""} ${
          selected && !isConnector
            ? "ring-2 ring-violet-500 ring-offset-2 ring-offset-transparent"
            : ""
        }`}
        style={{
          backgroundColor:
            isDatabase || isConnector || isSketch ? "transparent" : fillColor,
          border:
            isDatabase || isConnector || isSketch
              ? "none"
              : `${strokeWidth}px solid ${strokeColor}`,
          boxSizing: "border-box",
          width: "100%",
          height: "100%",
          overflow: "visible",
        }}
      >
        {canConnect && (
          <>
            <Handle
              type="target"
              position={Position.Left}
              id="target-left"
              style={handleStyle}
            />
            <Handle
              type="source"
              position={Position.Right}
              id="source-right"
              style={handleStyle}
            />
            <Handle
              type="target"
              position={Position.Top}
              id="target-top"
              style={handleStyle}
            />
            <Handle
              type="source"
              position={Position.Bottom}
              id="source-bottom"
              style={handleStyle}
            />
          </>
        )}

        {isSketch && !isConnector && roughMarkup && (
          <div
            className="pointer-events-none absolute inset-0 h-full w-full"
            style={{ overflow: "visible" }}
            dangerouslySetInnerHTML={{ __html: roughMarkup }}
          />
        )}

        {!isSketch && isDatabase && (
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            <path
              d="M 4 20 C 4 5, 96 5, 96 20 L 96 80 C 96 95, 4 95, 4 80 Z"
              fill={fillColor}
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            <ellipse
              cx="50"
              cy="20"
              rx="46"
              ry="12"
              fill={fillColor}
              stroke={strokeColor}
              strokeWidth={strokeWidth}
            />
            <path
              d="M 4 50 C 4 65, 96 65, 96 50"
              fill="none"
              stroke={strokeColor}
              strokeWidth={strokeWidth}
            />
            <path
              d="M 4 80 C 4 95, 96 95, 96 80"
              fill="none"
              stroke={strokeColor}
              strokeWidth={strokeWidth}
            />
          </svg>
        )}

        {isConnector && (
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${nodeSize.width} ${nodeSize.height}`}
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={isSketch ? "5 3" : undefined}
            />
            {isArrow && (
              <path
                d={arrowHeadPath}
                fill={strokeColor}
                stroke={strokeColor}
                strokeWidth="0.5"
                strokeLinejoin="round"
              />
            )}
          </svg>
        )}

        {data.label && (
          <span
            className={`relative z-10 text-sm text-center ${isDiamond && !isSketch ? "-rotate-45" : ""}`}
            style={{ color: textColor }}
          >
            {data.label}
          </span>
        )}
      </div>
    </div>
  );
}

function isLightColor(hex) {
  if (!hex || !/^#[0-9a-f]{6}$/i.test(hex)) return false;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150;
}

export default ShapeNode;
