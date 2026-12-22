function ShapeNode({ data, selected }) {
  const isSketch = data.mode === "sketch";
  const isDiamond = data.shape === "diamond";

  const shapeStyles = {
    rectangle: "rounded-sm",
    "rounded-rectangle": "rounded-xl",
    circle: "rounded-full",
    diamond: "",
  };

  const fillColor = data.fillColor || (isSketch ? "#fef3c7" : "#1e293b");

  const strokeColor = data.strokeColor || (isSketch ? "#334155" : "#a78bfa");

  const strokeWidth = data.strokeWidth ?? 2;

  return (
    <div
      className={`w-full h-full flex items-center justify-center ${
        shapeStyles[data.shape] || ""
      } ${isDiamond ? "rotate-45 scale-75" : ""} ${
        selected
          ? "ring-2 ring-violet-500 ring-offset-2 ring-offset-transparent"
          : ""
      }`}
      style={{
        backgroundColor: fillColor,
        border: `${strokeWidth}px ${
          isSketch ? "dashed" : "solid"
        } ${strokeColor}`,
        boxSizing: "border-box",
        width: "100%",
        height: "100%",
      }}
    >
      {data.label && (
        <span
          className={`text-sm ${isDiamond ? "-rotate-45" : ""}`}
          style={{
            color: data.textColor || (isSketch ? "#0f172a" : "#ffffff"),
          }}
        >
          {data.label}
        </span>
      )}
    </div>
  );
}

export default ShapeNode;
