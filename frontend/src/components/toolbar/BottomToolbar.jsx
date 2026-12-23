import { useState } from "react";
import {
  MousePointer2,
  Hand,
  Pencil,
  Eraser,
  Square,
  Circle,
  Diamond,
  ArrowRight,
  Minus,
  Type,
  Database,
  Zap,
  ImagePlus,
  Palette,
} from "lucide-react";

const tools = [
  { id: "select", label: "Select", icon: MousePointer2 },
  { id: "hand", label: "Pan", icon: Hand },
  { id: "pen", label: "Pen", icon: Pencil },
  { id: "laser", label: "Laser Pointer", icon: Zap },
  { id: "eraser", label: "Eraser", icon: Eraser },
  { id: "rectangle", label: "Rectangle", icon: Square },
  { id: "circle", label: "Circle", icon: Circle },
  { id: "diamond", label: "Diamond", icon: Diamond },
  { id: "database", label: "Database", icon: Database },
  { id: "line", label: "Line", icon: Minus },
  { id: "arrow", label: "Arrow", icon: ArrowRight },
  { id: "text", label: "Text", icon: Type },
  { id: "image", label: "Import Image", icon: ImagePlus },
];

const penColors = [
  "#111827",
  "#ffffff",
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#eab308",
  "#84cc16",
  "#22c55e",
  "#14b8a6",
  "#06b6d4",
  "#0ea5e9",
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#a855f7",
  "#d946ef",
  "#ec4899",
  "#a16207",
  "#64748b",
];

function BottomToolbar({
  activeTool,
  setActiveTool,
  theme,
  penColor = "#a78bfa",
  setPenColor,
}) {
  const isLight = theme === "light";
  const [paletteOpen, setPaletteOpen] = useState(false);

  return (
    <div className="absolute bottom-7 left-1/2 z-30 -translate-x-1/2">
      <div
        className={`flex items-center gap-1 rounded-xl border p-2 shadow-2xl ${
          isLight
            ? "border-slate-200 bg-white"
            : "border-slate-700 bg-slate-900"
        }`}
      >
        {tools.map((tool) => {
          const Icon = tool.icon;
          const active = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              title={tool.label}
              aria-label={tool.label}
              onClick={() => {
                setActiveTool(tool.id);
                if (tool.id !== "pen") setPaletteOpen(false);
              }}
              className={`flex h-10 w-10 items-center justify-center rounded-lg transition ${
                active
                  ? "bg-violet-600 text-white"
                  : isLight
                    ? "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon size={19} strokeWidth={1.8} />
            </button>
          );
        })}

        <div className="relative">
          <button
            type="button"
            title="Pen colours"
            aria-label="Pen colours"
            aria-expanded={paletteOpen}
            onClick={() => {
              setActiveTool("pen");
              setPaletteOpen((open) => !open);
            }}
            className={`relative flex h-10 w-10 items-center justify-center rounded-lg transition ${
              paletteOpen
                ? "bg-violet-600 text-white"
                : isLight
                  ? "text-slate-500 hover:bg-slate-100"
                  : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            <Palette size={18} />
            <span
              className="absolute bottom-1 right-1 h-2.5 w-2.5 rounded-full border border-white"
              style={{ backgroundColor: penColor }}
            />
          </button>

          {paletteOpen && (
            <div
              className={`absolute bottom-full left-1/2 mb-3 w-56 -translate-x-1/2 rounded-xl border p-3 shadow-2xl ${
                isLight
                  ? "border-slate-200 bg-white"
                  : "border-slate-700 bg-slate-900"
              }`}
            >
              <p
                className={`mb-2 text-xs font-semibold ${isLight ? "text-slate-700" : "text-slate-200"}`}
              >
                Pen colour
              </p>
              <div className="grid grid-cols-7 gap-2">
                {penColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    title={color}
                    aria-label={`Select ${color}`}
                    onClick={() => setPenColor?.(color)}
                    className={`h-5 w-5 rounded-full border-2 transition ${
                      penColor === color
                        ? "scale-110 border-violet-500 ring-2 ring-violet-400/40"
                        : "border-slate-400/40 hover:scale-110"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <div
                className={`mt-3 flex items-center justify-between border-t pt-3 ${isLight ? "border-slate-200" : "border-slate-700"}`}
              >
                <label
                  className={`text-xs ${isLight ? "text-slate-600" : "text-slate-300"}`}
                  htmlFor="flow-pen-custom-colour"
                >
                  Custom colour
                </label>
                <input
                  id="flow-pen-custom-colour"
                  type="color"
                  value={penColor}
                  onChange={(event) => setPenColor?.(event.target.value)}
                  className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent"
                  aria-label="Choose custom pen colour"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default BottomToolbar;
