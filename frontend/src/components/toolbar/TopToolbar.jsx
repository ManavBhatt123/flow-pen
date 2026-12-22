import {
  ArrowLeft,
  Undo2,
  Redo2,
  Download,
  Cloud,
  Settings,
  Sun,
  Moon,
} from "lucide-react";

function TopToolbar({ mode, setMode, theme, setTheme }) {
  const isLight = theme === "light";

  return (
    <header
      className={`z-30 flex h-16 shrink-0 items-center justify-between border-b px-5 ${
        isLight
          ? "border-slate-200 bg-white text-slate-900"
          : "border-slate-800 bg-[#080d1d] text-white"
      }`}
    >
      <div className="flex items-center gap-4">
        <button
          type="button"
          title="Back"
          className={`${
            isLight
              ? "text-slate-500 hover:text-slate-900"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <ArrowLeft size={20} />
        </button>

        <div>
          <h1 className="text-lg font-bold tracking-tight">Flow Pen</h1>
          <p
            className={
              isLight ? "text-xs text-slate-500" : "text-xs text-slate-500"
            }
          >
            Untitled Board
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span
          className={`flex items-center gap-1 text-xs ${
            isLight ? "text-slate-500" : "text-slate-500"
          }`}
        >
          <Cloud size={14} />
          Not saved
        </span>

        <button
          type="button"
          title="Undo"
          className={`rounded-lg p-2 ${
            isLight
              ? "text-slate-600 hover:bg-slate-100"
              : "text-slate-300 hover:bg-slate-800"
          }`}
        >
          <Undo2 size={18} />
        </button>

        <button
          type="button"
          title="Redo"
          className={`rounded-lg p-2 ${
            isLight
              ? "text-slate-600 hover:bg-slate-100"
              : "text-slate-300 hover:bg-slate-800"
          }`}
        >
          <Redo2 size={18} />
        </button>

        <div
          className={`flex rounded-lg p-1 ${
            isLight ? "bg-slate-100" : "bg-slate-900"
          }`}
        >
          <button
            type="button"
            onClick={() => setMode("sketch")}
            className={`rounded-md px-3 py-1.5 text-xs ${
              mode === "sketch"
                ? "bg-violet-600 text-white"
                : isLight
                  ? "text-slate-500 hover:text-slate-900"
                  : "text-slate-400 hover:text-white"
            }`}
          >
            Sketch
          </button>

          <button
            type="button"
            onClick={() => setMode("clean")}
            className={`rounded-md px-3 py-1.5 text-xs ${
              mode === "clean"
                ? "bg-violet-600 text-white"
                : isLight
                  ? "text-slate-500 hover:text-slate-900"
                  : "text-slate-400 hover:text-white"
            }`}
          >
            Clean
          </button>
        </div>

        <button
          type="button"
          onClick={() => setTheme(isLight ? "dark" : "light")}
          title={isLight ? "Switch to dark mode" : "Switch to light mode"}
          className={`flex h-9 w-9 items-center justify-center rounded-lg ${
            isLight
              ? "text-slate-600 hover:bg-slate-100"
              : "text-slate-300 hover:bg-slate-800"
          }`}
        >
          {isLight ? <Moon size={19} /> : <Sun size={19} />}
        </button>

        <button
          type="button"
          title="Export"
          className={`rounded-lg p-2 ${
            isLight
              ? "text-slate-600 hover:bg-slate-100"
              : "text-slate-300 hover:bg-slate-800"
          }`}
        >
          <Download size={18} />
        </button>

        <button
          type="button"
          title="Settings"
          className={`rounded-lg p-2 ${
            isLight
              ? "text-slate-600 hover:bg-slate-100"
              : "text-slate-300 hover:bg-slate-800"
          }`}
        >
          <Settings size={18} />
        </button>
      </div>
    </header>
  );
}

export default TopToolbar;
