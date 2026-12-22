function ShapeNode({ data, selected }) {
  const isSketch = data.mode === "sketch";

  const shapeStyles = {
    rectangle: "rounded-sm",
    "rounded-rectangle": "rounded-xl",
    circle: "rounded-full",
    diamond: "",
  };

  const isDiamond = data.shape === "diamond";

  return (
    <div
      className={`w-full h-full flex items-center justify-center ${
        isSketch
          ? "bg-amber-100 border-2 border-slate-700"
          : "bg-slate-800 border-2 border-violet-400"
      } ${shapeStyles[data.shape] || ""} ${
        isDiamond ? "rotate-45 scale-75" : ""
      } ${
        selected
          ? "ring-2 ring-violet-500 ring-offset-2 ring-offset-transparent"
          : ""
      }`}
      style={{
        borderStyle: isSketch ? "dashed" : "solid",
      }}
    >
      {data.label && (
        <span
          className={`text-sm ${
            isSketch ? "text-slate-900" : "text-white"
          } ${isDiamond ? "-rotate-45" : ""}`}
        >
          {data.label}
        </span>
      )}
    </div>
  );
}

export default ShapeNode;
