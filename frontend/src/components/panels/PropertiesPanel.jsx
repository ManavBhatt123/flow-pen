const FILL_COLORS = [
  "#1e293b",
  "#334155",
  "#7c3aed",
  "#2563eb",
  "#0f766e",
  "#15803d",
  "#fef3c7",
  "#fee2e2",
  "#ffffff",
];

const STROKE_COLORS = [
  "#a78bfa",
  "#60a5fa",
  "#34d399",
  "#fbbf24",
  "#f87171",
  "#ffffff",
  "#334155",
];

function PropertiesPanel({
  selectedNode,
  updateSelectedNode,
  deleteSelectedNode,
}) {
  const data = selectedNode?.data;

  return (
    <aside className="w-64 shrink-0 overflow-y-auto border-l border-slate-800 bg-slate-950 p-5 text-white">
      <h2 className="text-sm font-semibold">Properties</h2>

      <p className="mt-2 text-xs text-slate-500">
        {selectedNode
          ? "Customize the selected object."
          : "Select an object to customize its appearance."}
      </p>

      {!selectedNode && (
        <div className="mt-8 border-t border-slate-800 pt-5">
          <h3 className="text-xs font-medium text-slate-400">INFORMATION</h3>
          <p className="mt-3 text-xs text-slate-500">No object selected</p>
        </div>
      )}

      {selectedNode && selectedNode.type === "shape" && (
        <>
          <div className="mt-8 border-t border-slate-800 pt-5">
            <h3 className="text-xs font-medium text-slate-400">APPEARANCE</h3>

            <div className="mt-5">
              <label className="text-xs text-slate-400">Fill color</label>

              <div className="mt-3 flex flex-wrap gap-2">
                {FILL_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    title={color}
                    onClick={() => updateSelectedNode({ fillColor: color })}
                    className={`h-7 w-7 rounded-md border-2 ${
                      data.fillColor === color
                        ? "border-violet-400 ring-2 ring-violet-500"
                        : "border-slate-600"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-6">
              <label className="text-xs text-slate-400">Border color</label>

              <div className="mt-3 flex flex-wrap gap-2">
                {STROKE_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    title={color}
                    onClick={() => updateSelectedNode({ strokeColor: color })}
                    className={`h-7 w-7 rounded-md border-2 ${
                      data.strokeColor === color
                        ? "border-violet-400 ring-2 ring-violet-500"
                        : "border-slate-600"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between">
                <label className="text-xs text-slate-400">
                  Border thickness
                </label>

                <span className="text-xs text-slate-300">
                  {data.strokeWidth ?? 2}px
                </span>
              </div>

              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={data.strokeWidth ?? 2}
                onChange={(event) =>
                  updateSelectedNode({
                    strokeWidth: Number(event.target.value),
                  })
                }
                className="mt-3 w-full accent-violet-500"
              />
            </div>
          </div>

          <div className="mt-8 border-t border-slate-800 pt-5">
            <button
              type="button"
              onClick={deleteSelectedNode}
              className="w-full rounded-lg border border-red-900/60 bg-red-950/40 px-3 py-2 text-xs font-medium text-red-400 transition hover:bg-red-900/40"
            >
              Delete object
            </button>
          </div>
        </>
      )}
    </aside>
  );
}

export default PropertiesPanel;
