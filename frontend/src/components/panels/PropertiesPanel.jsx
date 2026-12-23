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
  theme,
  selectedNode,
  selectedEdge,
  updateSelectedNode,
  updateSelectedEdge,
  deleteSelectedNode,
  deleteSelectedEdge,
}) {
  const data = selectedNode?.data;
  const edgeData = selectedEdge?.data || {};
  const isShape = selectedNode?.type === "shape";
  const isText = selectedNode?.type === "text";
  const isLight = theme === "light";
  const panelClass = isLight
    ? "border-slate-200 bg-white text-slate-900"
    : "border-slate-800 bg-slate-950 text-white";
  const headingClass = isLight ? "text-slate-500" : "text-slate-400";
  const dividerClass = isLight ? "border-slate-200" : "border-slate-800";
  const selectClass = isLight
    ? "border-slate-300 bg-white text-slate-900"
    : "border-slate-700 bg-slate-900 text-white";
  const isLineShape =
    isShape && (data?.shape === "line" || data?.shape === "arrow");
  const edgeColor = selectedEdge?.style?.stroke || "#a78bfa";
  const edgeWidth = selectedEdge?.style?.strokeWidth ?? 2;
  const edgeStyle =
    edgeData.connectorStyle ||
    (selectedEdge?.type === "straight"
      ? "straight"
      : selectedEdge?.type === "default"
        ? "curved"
        : "stepped");

  const colorSwatches = (colors, value, onPick) => (
    <div className="mt-3 flex flex-wrap gap-2">
      {colors.map((color) => (
        <button
          key={color}
          type="button"
          title={color}
          onClick={() => onPick(color)}
          className={`h-7 w-7 rounded-md border-2 ${value === color ? "border-violet-400 ring-2 ring-violet-500" : isLight ? "border-slate-300" : "border-slate-600"}`}
          style={{ backgroundColor: color }}
        />
      ))}
    </div>
  );

  return (
    <aside
      className={`z-10 w-64 shrink-0 overflow-y-auto border-l p-5 ${panelClass}`}
    >
      <h2 className="text-sm font-semibold">Properties</h2>
      <p className="mt-2 text-xs text-slate-500">
        {selectedEdge
          ? "Customize the selected connector."
          : selectedNode
            ? "Customize the selected object."
            : "Select an object or connector to customize its appearance."}
      </p>

      {!selectedNode && !selectedEdge && (
        <div className={`mt-8 border-t pt-5 ${dividerClass}`}>
          <h3 className={`text-xs font-medium ${headingClass}`}>INFORMATION</h3>
          <p className="mt-3 text-xs text-slate-500">No object selected</p>
        </div>
      )}

      {selectedEdge && (
        <div className={`mt-8 border-t pt-5 ${dividerClass}`}>
          <h3 className={`text-xs font-medium ${headingClass}`}>CONNECTOR</h3>
          <label className={`mt-5 block text-xs ${headingClass}`}>
            Connector style
          </label>
          <select
            value={edgeStyle}
            onChange={(e) =>
              updateSelectedEdge({ connectorStyle: e.target.value })
            }
            className={`mt-2 w-full rounded-lg border px-3 py-2 text-xs ${selectClass}`}
          >
            <option value="straight">Straight</option>
            <option value="curved">Curved</option>
            <option value="stepped">Stepped</option>
          </select>

          <label className={`mt-6 block text-xs ${headingClass}`}>
            Connector color
          </label>
          {colorSwatches(STROKE_COLORS, edgeColor, (strokeColor) =>
            updateSelectedEdge({ strokeColor }),
          )}
          <input
            type="color"
            aria-label="Custom connector color"
            value={edgeColor}
            onChange={(e) =>
              updateSelectedEdge({ strokeColor: e.target.value })
            }
            className={`mt-3 h-9 w-full cursor-pointer rounded border ${isLight ? "border-slate-300" : "border-slate-700"}`}
          />

          <div className="mt-6 flex items-center justify-between">
            <label className={`text-xs ${headingClass}`}>Thickness</label>
            <span className={`text-xs ${headingClass}`}>{edgeWidth}px</span>
          </div>
          <input
            type="range"
            min="1"
            max="8"
            value={edgeWidth}
            onChange={(e) =>
              updateSelectedEdge({ strokeWidth: Number(e.target.value) })
            }
            className="mt-3 w-full accent-violet-500"
          />

          <label className={`mt-6 block text-xs ${headingClass}`}>
            Arrow direction
          </label>
          <select
            value={edgeData.arrowDirection || "end"}
            onChange={(e) =>
              updateSelectedEdge({ arrowDirection: e.target.value })
            }
            className={`mt-2 w-full rounded-lg border px-3 py-2 text-xs ${selectClass}`}
          >
            <option value="none">No arrow</option>
            <option value="start">Start</option>
            <option value="end">End</option>
            <option value="both">Both ends</option>
          </select>
        </div>
      )}

      {isShape && data && (
        <div className={`mt-8 border-t pt-5 ${dividerClass}`}>
          <h3 className={`text-xs font-medium ${headingClass}`}>APPEARANCE</h3>
          {!isLineShape && (
            <>
              <label className={`mt-5 block text-xs ${headingClass}`}>
                Fill color
              </label>
              {colorSwatches(FILL_COLORS, data.fillColor, (fillColor) =>
                updateSelectedNode({ fillColor }),
              )}
            </>
          )}
          <label className={`mt-6 block text-xs ${headingClass}`}>
            {isLineShape ? "Line color" : "Border color"}
          </label>
          {colorSwatches(STROKE_COLORS, data.strokeColor, (strokeColor) =>
            updateSelectedNode({ strokeColor }),
          )}
          <div className="mt-6 flex items-center justify-between">
            <label className={`text-xs ${headingClass}`}>
              {isLineShape ? "Line thickness" : "Border thickness"}
            </label>
            <span className={`text-xs ${headingClass}`}>
              {data.strokeWidth ?? 2}px
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            value={data.strokeWidth ?? 2}
            onChange={(e) =>
              updateSelectedNode({ strokeWidth: Number(e.target.value) })
            }
            className="mt-3 w-full accent-violet-500"
          />
        </div>
      )}

      {isText && data && (
        <div className={`mt-8 border-t pt-5 ${dividerClass}`}>
          <h3 className={`text-xs font-medium ${headingClass}`}>TYPOGRAPHY</h3>
          <div className="mt-5 flex items-center justify-between">
            <label className={`text-xs ${headingClass}`}>Font size</label>
            <span className={`text-xs ${headingClass}`}>
              {data.fontSize ?? 16}px
            </span>
          </div>
          <input
            type="range"
            min="12"
            max="48"
            value={data.fontSize ?? 16}
            onChange={(e) =>
              updateSelectedNode({ fontSize: Number(e.target.value) })
            }
            className="mt-3 w-full accent-violet-500"
          />

          <label className={`mt-6 block text-xs ${headingClass}`}>
            Font weight
          </label>
          <select
            value={data.fontWeight || "400"}
            onChange={(e) => updateSelectedNode({ fontWeight: e.target.value })}
            className={`mt-2 w-full rounded-lg border px-3 py-2 text-xs ${selectClass}`}
          >
            <option value="400">Regular</option>
            <option value="500">Medium</option>
            <option value="600">Semi Bold</option>
            <option value="700">Bold</option>
          </select>

          <label className={`mt-6 block text-xs ${headingClass}`}>
            Font family
          </label>
          <select
            value={data.fontFamily || "Arial"}
            onChange={(e) => updateSelectedNode({ fontFamily: e.target.value })}
            className={`mt-2 w-full rounded-lg border px-3 py-2 text-xs ${selectClass}`}
          >
            <option value="Arial">Arial</option>
            <option value="Verdana">Verdana</option>
            <option value="Georgia">Georgia</option>
            <option value="Times New Roman">Times New Roman</option>
            <option value="Courier New">Courier New</option>
            <option value="Trebuchet MS">Trebuchet MS</option>
          </select>

          <label className={`mt-6 block text-xs ${headingClass}`}>
            Text color
          </label>
          {colorSwatches(TEXT_COLORS, data.textColor, (textColor) =>
            updateSelectedNode({ textColor }),
          )}
          <input
            type="color"
            value={data.textColor || "#ffffff"}
            onChange={(e) => updateSelectedNode({ textColor: e.target.value })}
            className={`mt-3 h-9 w-full cursor-pointer rounded border ${isLight ? "border-slate-300" : "border-slate-700"}`}
          />

          <label className={`mt-6 block text-xs ${headingClass}`}>
            Alignment
          </label>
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
                className={`flex flex-1 items-center justify-center rounded-lg border py-2 ${(data.textAlign || "left") === value ? "border-violet-500 bg-violet-500/20 text-violet-500" : isLight ? "border-slate-300 text-slate-500 hover:bg-slate-100" : "border-slate-700 text-slate-400 hover:bg-slate-800"}`}
              >
                <Icon size={16} />
              </button>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between">
            <label className={`text-xs ${headingClass}`}>Opacity</label>
            <span className={`text-xs ${headingClass}`}>
              {Math.round((data.opacity ?? 1) * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={(data.opacity ?? 1) * 100}
            onChange={(e) =>
              updateSelectedNode({ opacity: Number(e.target.value) / 100 })
            }
            className="mt-3 w-full accent-violet-500"
          />
        </div>
      )}

      {(selectedNode || selectedEdge) && (
        <div className={`mt-8 border-t pt-5 ${dividerClass}`}>
          <button
            type="button"
            onClick={selectedEdge ? deleteSelectedEdge : deleteSelectedNode}
            className="w-full rounded-lg border border-red-900/60 bg-red-950/10 px-3 py-2 text-xs font-medium text-red-500 transition hover:bg-red-500/10"
          >
            Delete {selectedEdge ? "connector" : "object"}
          </button>
        </div>
      )}
    </aside>
  );
}

export default PropertiesPanel;
