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
} from "lucide-react";

const tools = [
  { id: "select", label: "Select", icon: MousePointer2 },
  { id: "hand", label: "Pan", icon: Hand },
  { id: "pen", label: "Pen", icon: Pencil },
  { id: "eraser", label: "Eraser", icon: Eraser },
  { id: "rectangle", label: "Rectangle", icon: Square },
  { id: "circle", label: "Circle", icon: Circle },
  { id: "diamond", label: "Diamond", icon: Diamond },
  { id: "database", label: "Database", icon: Database },
  { id: "line", label: "Line", icon: Minus },
  { id: "arrow", label: "Arrow", icon: ArrowRight },
  { id: "text", label: "Text", icon: Type },
];

function BottomToolbar({ activeTool, setActiveTool, theme }) {
  const isLight = theme === "light";

  return (
    <div className="absolute bottom-7 left-1/2 z-20 -translate-x-1/2">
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
              onClick={() => setActiveTool(tool.id)}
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
      </div>
    </div>
  );
}

export default BottomToolbar;
