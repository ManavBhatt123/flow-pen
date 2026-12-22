import { useState } from "react";

import TopToolbar from "../components/toolbar/TopToolbar";
import BottomToolbar from "../components/toolbar/BottomToolbar";
import DrawingCanvas from "../components/canvas/DrawingCanvas";
import PropertiesPanel from "../components/panels/PropertiesPanel";

function Editor() {
  const [mode, setMode] = useState("clean");
  const [activeTool, setActiveTool] = useState("select");

  return (
    <div className="h-screen w-full flex flex-col overflow-hidden">
      <TopToolbar mode={mode} setMode={setMode} />

      <div className="flex flex-1 min-h-0">
        <DrawingCanvas
          mode={mode}
          activeTool={activeTool}
          setActiveTool={setActiveTool}
        />

        <PropertiesPanel />
      </div>

      <BottomToolbar activeTool={activeTool} setActiveTool={setActiveTool} />
    </div>
  );
}

export default Editor;
