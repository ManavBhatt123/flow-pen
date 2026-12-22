import { AlignLeft, AlignCenter, AlignRight } from "lucide-react";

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

const TEXT_COLORS = [
  "#ffffff",
  "#f8fafc",
  "#cbd5e1",
  "#a78bfa",
  "#60a5fa",
  "#34d399",
  "#fbbf24",
  "#f87171",
  "#fb923c",
];

function PropertiesPanel({
  selectedNode,
  updateSelectedNode,
  deleteSelectedNode,
}) {
  const data = selectedNode?.data;

  const isShape = selectedNode?.type === "shape";
  const isText = selectedNode?.type === "text";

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

      {/* SHAPE PROPERTIES */}
      {isShape && data && (
        <div className="mt-8 border-t border-slate-800 pt-5">
          <h3 className="text-xs font-medium text-slate-400">APPEARANCE</h3>

          {/* Fill color */}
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

          {/* Border color */}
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

          {/* Border thickness */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <label className="text-xs text-slate-400">Border thickness</label>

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
      )}

      {/* TEXT PROPERTIES */}
      {isText && data && (
        <div className="mt-8 border-t border-slate-800 pt-5">
          <h3 className="text-xs font-medium text-slate-400">TYPOGRAPHY</h3>

          {/* Font size */}
          <div className="mt-5">
            <div className="flex items-center justify-between">
              <label className="text-xs text-slate-400">Font size</label>

              <span className="text-xs text-slate-300">
                {data.fontSize ?? 16}px
              </span>
            </div>

            <input
              type="range"
              min="12"
              max="48"
              step="1"
              value={data.fontSize ?? 16}
              onChange={(event) =>
                updateSelectedNode({
                  fontSize: Number(event.target.value),
                })
              }
              className="mt-3 w-full accent-violet-500"
            />
          </div>

          {/* Font weight */}
          <div className="mt-6">
            <label className="text-xs text-slate-400">Font weight</label>

            <select
              value={data.fontWeight || "400"}
              onChange={(event) =>
                updateSelectedNode({
                  fontWeight: event.target.value,
                })
              }
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-violet-500"
            >
              <option value="400">Regular</option>
              <option value="500">Medium</option>
              <option value="600">Semi Bold</option>
              <option value="700">Bold</option>
            </select>
          </div>

          {/* Font family */}
          <div className="mt-6">
            <label className="text-xs text-slate-400">Font family</label>

            <select
              value={data.fontFamily || "Arial"}
              onChange={(event) =>
                updateSelectedNode({
                  fontFamily: event.target.value,
                })
              }
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-violet-500"
            >
              <option value="Arial">Arial</option>
              <option value="Verdana">Verdana</option>
              <option value="Georgia">Georgia</option>
              <option value="Times New Roman">Times New Roman</option>
              <option value="Courier New">Courier New</option>
              <option value="Trebuchet MS">Trebuchet MS</option>
            </select>
          </div>

          {/* Text color */}
          <div className="mt-6">
            <label className="text-xs text-slate-400">Text color</label>

            <div className="mt-3 flex flex-wrap gap-2">
              {TEXT_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  title={color}
                  onClick={() => updateSelectedNode({ textColor: color })}
                  className={`h-7 w-7 rounded-md border-2 ${
                    data.textColor === color
                      ? "border-violet-400 ring-2 ring-violet-500"
                      : "border-slate-600"
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>

            <input
              type="color"
              value={data.textColor || "#ffffff"}
              onChange={(event) =>
                updateSelectedNode({
                  textColor: event.target.value,
                })
              }
              className="mt-3 h-9 w-full cursor-pointer rounded border border-slate-700 bg-slate-900"
            />
          </div>

          {/* Text alignment */}
          <div className="mt-6">
            <label className="text-xs text-slate-400">Alignment</label>

            <div className="mt-3 flex gap-2">
              {[
                { value: "left", icon: AlignLeft, label: "Left" },
                { value: "center", icon: AlignCenter, label: "Center" },
                { value: "right", icon: AlignRight, label: "Right" },
              ].map(({ value, icon: Icon, label }) => (
                <button
                  key={value}
                  type="button"
                  title={label}
                  onClick={() => updateSelectedNode({ textAlign: value })}
                  className={`flex flex-1 items-center justify-center rounded-lg border py-2 ${
                    (data.textAlign || "left") === value
                      ? "border-violet-500 bg-violet-500/20 text-violet-300"
                      : "border-slate-700 text-slate-400 hover:bg-slate-800"
                  }`}
                >
                  <Icon size={16} />
                </button>
              ))}
            </div>
          </div>

          {/* Text opacity */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <label className="text-xs text-slate-400">Opacity</label>

              <span className="text-xs text-slate-300">
                {Math.round((data.opacity ?? 1) * 100)}%
              </span>
            </div>

            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={(data.opacity ?? 1) * 100}
              onChange={(event) =>
                updateSelectedNode({
                  opacity: Number(event.target.value) / 100,
                })
              }
              className="mt-3 w-full accent-violet-500"
            />
          </div>
        </div>
      )}

      {/* DELETE OBJECT */}
      {selectedNode && (
        <div className="mt-8 border-t border-slate-800 pt-5">
          <button
            type="button"
            onClick={deleteSelectedNode}
            className="w-full rounded-lg border border-red-900/60 bg-red-950/40 px-3 py-2 text-xs font-medium text-red-400 transition hover:bg-red-900/40"
          >
            Delete object
          </button>
        </div>
      )}
    </aside>
  );
}

export default PropertiesPanel;
