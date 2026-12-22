function PropertiesPanel() {
  return (
    <aside className="w-64 shrink-0 border-l border-slate-800 bg-slate-950 p-5 text-white">
      <h2 className="text-sm font-semibold">Properties</h2>

      <p className="mt-2 text-xs text-slate-500">
        Select an object to customize its appearance.
      </p>

      <div className="mt-8 border-t border-slate-800 pt-5">
        <h3 className="text-xs font-medium text-slate-400">CANVAS</h3>

        <div className="mt-4">
          <label className="text-xs text-slate-400">Background</label>

          <div className="mt-2 flex gap-2">
            <div className="h-8 w-8 rounded-lg border border-slate-600 bg-[#111318]" />
            <div className="h-8 w-8 rounded-lg border border-slate-600 bg-white" />
            <div className="h-8 w-8 rounded-lg border border-slate-600 bg-[#f8f8f5]" />
          </div>
        </div>
      </div>

      <div className="mt-8 border-t border-slate-800 pt-5">
        <h3 className="text-xs font-medium text-slate-400">INFORMATION</h3>

        <p className="mt-3 text-xs text-slate-500">No object selected</p>
      </div>
    </aside>
  );
}

export default PropertiesPanel;
