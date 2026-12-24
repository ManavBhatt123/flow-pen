import { useEffect, useState } from "react";

import {
  ArrowLeft,
  Undo2,
  Redo2,
  Download,
  Sun,
  Moon,
  Image,
  Layers,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

function TopToolbar({
  mode,
  setMode,
  theme,
  setTheme,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onExport,
  onBack,
  boardTitle = "Untitled Board",
  saveStatus = "Saved",
}) {
  const isLight = theme === "light";
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [showSavedStatus, setShowSavedStatus] = useState(false);

  useEffect(() => {
    if (saveStatus === "Saved") {
      const showTimeoutId = window.setTimeout(
        () => setShowSavedStatus(true),
        0,
      );

      const hideTimeoutId = window.setTimeout(
        () => setShowSavedStatus(false),
        2500,
      );

      return () => {
        window.clearTimeout(showTimeoutId);
        window.clearTimeout(hideTimeoutId);
      };
    }

    const hideTimeoutId = window.setTimeout(() => setShowSavedStatus(false), 0);

    return () => window.clearTimeout(hideTimeoutId);
  }, [saveStatus]);

  const shouldShowSaveStatus = saveStatus !== "Saved" || showSavedStatus;

  const buttonClass = isLight
    ? "text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
    : "text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-30";

  const handleExport = (transparent) => {
    setExportMenuOpen(false);
    onExport?.(transparent);
  };

  return (
    <header
      className={`z-30 flex min-h-16 shrink-0 items-center justify-between gap-3 border-b px-4 py-2 md:px-5 ${
        isLight
          ? "border-slate-200 bg-white text-slate-900"
          : "border-slate-800 bg-[#080d1d] text-white"
      }`}
    >
      {/* Back button and board identity */}
      <div className="flex min-w-0 shrink-0 items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          title="Back to My Boards"
          className={`flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
            isLight
              ? "border-slate-200 hover:bg-slate-100"
              : "border-slate-700 hover:bg-slate-800"
          }`}
        >
          <ArrowLeft size={16} />
          <span>My Boards</span>
        </button>

        <div className="min-w-0 border-l border-slate-700 pl-3">
          <h1 className="text-base font-bold tracking-tight">Flow Pen</h1>
          <p className="max-w-40 truncate text-xs text-slate-500">
            {boardTitle}
          </p>
        </div>
      </div>

      {/* Toolbar controls */}
      <div className="flex min-w-0 items-center gap-2 md:gap-3">
        {shouldShowSaveStatus && (
          <span
            className={`hidden items-center gap-1.5 text-xs sm:flex ${
              saveStatus === "Save failed"
                ? "text-red-400"
                : saveStatus === "Saving…"
                  ? isLight
                    ? "text-slate-500"
                    : "text-slate-400"
                  : "text-emerald-500"
            }`}
            role="status"
            aria-live="polite"
          >
            {saveStatus === "Saving…" ? (
              <LoaderCircle size={14} className="animate-spin" />
            ) : saveStatus === "Save failed" ? (
              <AlertCircle size={14} />
            ) : (
              <CheckCircle2 size={14} />
            )}

            {saveStatus === "Saving…"
              ? "Saving…"
              : saveStatus === "Save failed"
                ? "Save failed"
                : "All changes saved"}
          </span>
        )}

        <button
          type="button"
          title="Undo (Ctrl + Z)"
          onClick={onUndo}
          disabled={!canUndo}
          className={`rounded-lg p-2 transition ${buttonClass}`}
        >
          <Undo2 size={18} />
        </button>

        <button
          type="button"
          title="Redo (Ctrl + Shift + Z)"
          onClick={onRedo}
          disabled={!canRedo}
          className={`rounded-lg p-2 transition ${buttonClass}`}
        >
          <Redo2 size={18} />
        </button>

        <div
          className={`flex shrink-0 rounded-lg p-1 ${
            isLight ? "bg-slate-100" : "bg-slate-900"
          }`}
        >
          <button
            type="button"
            onClick={() => setMode("sketch")}
            className={`rounded-md px-2 py-1.5 text-xs ${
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
            className={`rounded-md px-2 py-1.5 text-xs ${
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
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${buttonClass}`}
        >
          {isLight ? <Moon size={19} /> : <Sun size={19} />}
        </button>

        {/* Export menu */}
        <div className="relative shrink-0">
          <button
            type="button"
            title="Export canvas"
            aria-expanded={exportMenuOpen}
            onClick={() => setExportMenuOpen((open) => !open)}
            className={`rounded-lg p-2 ${buttonClass}`}
          >
            <Download size={18} />
          </button>

          {exportMenuOpen && (
            <div
              className={`absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border p-1 shadow-xl ${
                isLight
                  ? "border-slate-200 bg-white"
                  : "border-slate-700 bg-[#151a2b]"
              }`}
            >
              <button
                type="button"
                onClick={() => handleExport(false)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${
                  isLight
                    ? "text-slate-700 hover:bg-slate-100"
                    : "text-slate-200 hover:bg-slate-800"
                }`}
              >
                <Image size={17} />
                <span>Export PNG</span>
              </button>

              <button
                type="button"
                onClick={() => handleExport(true)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${
                  isLight
                    ? "text-slate-700 hover:bg-slate-100"
                    : "text-slate-200 hover:bg-slate-800"
                }`}
              >
                <Layers size={17} />
                <span>Transparent PNG</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default TopToolbar;
