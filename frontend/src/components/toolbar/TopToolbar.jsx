import {
  ArrowLeft,
  Undo2,
  Redo2,
  Download,
  Cloud,
  Settings,
} from "lucide-react";

function TopToolbar({ mode, setMode }) {
  return (
    <header className="h-16 border-b border-slate-800 bg-slate-950 flex items-center justify-between px-5 text-white">
      <div className="flex items-center gap-4">
        <button className="text-slate-400 hover:text-white">
          <ArrowLeft size={20} />
        </button>

        <div>
          <h1 className="text-lg font-bold tracking-tight">Flow Pen</h1>
          <p className="text-xs text-slate-500">Untitled Board</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs text-slate-500 flex items-center gap-1">
          <Cloud size={14} />
          Not saved
        </span>

        <button className="p-2 rounded-lg hover:bg-slate-800">
          <Undo2 size={18} />
        </button>

        <button className="p-2 rounded-lg hover:bg-slate-800">
          <Redo2 size={18} />
        </button>

        <div className="flex rounded-lg bg-slate-900 p-1">
          <button
            onClick={() => setMode("sketch")}
            className={`px-3 py-1.5 rounded-md text-xs ${
              mode === "sketch"
                ? "bg-violet-600 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Sketch
          </button>

          <button
            onClick={() => setMode("clean")}
            className={`px-3 py-1.5 rounded-md text-xs ${
              mode === "clean"
                ? "bg-violet-600 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Clean
          </button>
        </div>

        <button className="p-2 rounded-lg hover:bg-slate-800">
          <Download size={18} />
        </button>

        <button className="p-2 rounded-lg hover:bg-slate-800">
          <Settings size={18} />
        </button>
      </div>
    </header>
  );
}

export default TopToolbar;
