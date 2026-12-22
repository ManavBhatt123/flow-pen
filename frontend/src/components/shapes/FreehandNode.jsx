import { useEffect, useRef } from "react";
import rough from "roughjs";

function FreehandNode({ data }) {
  const svgRef = useRef(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || data.points.length < 2) return;

    svg.replaceChildren();

    const width = Math.max(data.width, 1);
    const height = Math.max(data.height, 1);

    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

    const generator = rough.svg(svg);

    const path = data.points
      .map(([x, y], index) => {
        return `${index === 0 ? "M" : "L"} ${x} ${y}`;
      })
      .join(" ");

    const drawing = generator.path(path, {
      stroke: data.color || "#a78bfa",
      strokeWidth: data.strokeWidth || 3,
      roughness: data.mode === "sketch" ? 1.2 : 0,
      bowing: data.mode === "sketch" ? 0.5 : 0,
      fill: "none",
    });

    svg.appendChild(drawing);
  }, [data]);

  return (
    <svg
      ref={svgRef}
      width={data.width || 1}
      height={data.height || 1}
      style={{
        display: "block",
        overflow: "visible",
        pointerEvents: "none",
      }}
    />
  );
}

export default FreehandNode;
