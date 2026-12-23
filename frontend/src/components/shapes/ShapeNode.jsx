import { useEffect, useRef, useState } from "react";
import { Handle, Position, NodeResizer } from "@xyflow/react";

function ShapeNode({ data, selected }) {
  const isSketch = data.mode === "sketch";
  const isDiamond = data.shape === "diamond";
  const isCircle = data.shape === "circle";
  const isDatabase = data.shape === "database";
  const isLine = data.shape === "line";
  const isArrow = data.shape === "arrow";
  const isConnector = isLine || isArrow;
  const canConnect = !isConnector;

  const nodeRef = useRef(null);
  const [nodeSize, setNodeSize] = useState({
    width: 100,
    height: 100,
  });

  useEffect(() => {
    if (!isConnector || !nodeRef.current) return;

    const element = nodeRef.current;

    const updateSize = () => {
      const rect = element.getBoundingClientRect();

      setNodeSize({
        width: Math.max(1, rect.width),
        height: Math.max(1, rect.height),
      });
    };

    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(element);

    return () => observer.disconnect();
  }, [isConnector]);

  const shapeStyles = {
    rectangle: "rounded-sm",
    "rounded-rectangle": "rounded-xl",
    circle: "rounded-full",
    diamond: "",
  };

  const fillColor = data.fillColor || (isSketch ? "#fef3c7" : "#1e293b");

  const strokeColor = data.strokeColor || (isSketch ? "#334155" : "#a78bfa");

  const strokeWidth = data.strokeWidth ?? 2;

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

  const handleStyle = {
    width: 9,
    height: 9,
    border: `2px solid ${isLightColor(strokeColor) ? "#334155" : "#ffffff"}`,
    background: strokeColor,
    opacity: 0.95,
  };

  return (
    <div
      ref={nodeRef}
      className="relative h-full w-full"
      style={{
        minWidth: 0,
        minHeight: 0,
      }}
    >
      {/* Resize controls */}
      <NodeResizer
        isVisible={selected}
        minWidth={40}
        minHeight={40}
        keepAspectRatio={isCircle}
        color="#8b5cf6"
        lineStyle={{
          borderWidth: 1,
        }}
        handleStyle={{
          width: 9,
          height: 9,
          borderRadius: 3,
          backgroundColor: "#ffffff",
          border: "1.5px solid #8b5cf6",
        }}
      />

      {/* Shape appearance */}
      <div
        className={`relative flex h-full w-full items-center justify-center ${
          isDatabase || isConnector ? "" : shapeStyles[data.shape] || ""
        } ${isDiamond ? "rotate-45 scale-75" : ""} ${
          selected && !isConnector
            ? "ring-2 ring-violet-500 ring-offset-2 ring-offset-transparent"
            : ""
        }`}
        style={{
          backgroundColor:
            isDatabase || isConnector ? "transparent" : fillColor,
          border:
            isDatabase || isConnector
              ? "none"
              : `${strokeWidth}px ${
                  isSketch ? "dashed" : "solid"
                } ${strokeColor}`,
          boxSizing: "border-box",
          width: "100%",
          height: "100%",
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

        {isDatabase && (
          <svg
            aria-hidden="true"
            viewBox="0 0 120 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            <path
              d="M 2,16 C 2,-2 118,-2 118,16 L 118,82 C 118,100 2,100 2,82 Z"
              fill={fillColor}
              stroke={strokeColor}
              strokeWidth={Math.max(1, strokeWidth * 0.8)}
              strokeDasharray={isSketch ? "5 3" : undefined}
              vectorEffect="non-scaling-stroke"
            />

            <path
              d="M 2,16 C 2,34 118,34 118,16"
              fill="none"
              stroke={strokeColor}
              strokeWidth={Math.max(1, strokeWidth * 0.8)}
              strokeDasharray={isSketch ? "5 3" : undefined}
              vectorEffect="non-scaling-stroke"
            />

            <path
              d="M 2,49 C 2,67 118,67 118,49"
              fill="none"
              stroke={strokeColor}
              strokeWidth={Math.max(1, strokeWidth * 0.8)}
              strokeDasharray={isSketch ? "5 3" : undefined}
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}

        {data.label && (
          <span
            className={`relative z-10 text-sm text-center ${
              isDiamond ? "-rotate-45" : ""
            }`}
            style={{
              color: data.textColor || (isSketch ? "#0f172a" : "#ffffff"),
            }}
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
