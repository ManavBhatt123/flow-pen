import {
  MousePointer2,
  Hand,
  Pencil,
  Eraser,
  Square,
  Circle,
  Diamond,
  ArrowRight,
  Type,
} from "lucide-react";

const tools = [
  { id: "select", label: "Select", icon: MousePointer2 },
  { id: "hand", label: "Pan", icon: Hand },
  { id: "pen", label: "Pen", icon: Pencil },
  { id: "eraser", label: "Eraser", icon: Eraser },
  { id: "rectangle", label: "Rectangle", icon: Square },
  { id: "circle", label: "Circle", icon: Circle },
  { id: "diamond", label: "Diamond", icon: Diamond },
  { id: "arrow", label: "Arrow", icon: ArrowRight },
  { id: "text", label: "Text", icon: Type },
];

function BottomToolbar({ activeTool, setActiveTool }) {
  return (
    <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20">
      <div className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 p-2 shadow-2xl">
        {tools.map((tool) => {
          const Icon = tool.icon;
          const active = activeTool === tool.id;

          return (
            <button
              key={tool.id}
              title={tool.label}
              onClick={() => setActiveTool(tool.id)}
              className={`h-10 w-10 flex items-center justify-center rounded-lg transition ${
                active
                  ? "bg-violet-600 text-white"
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
