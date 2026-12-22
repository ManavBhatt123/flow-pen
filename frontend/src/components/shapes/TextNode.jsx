import { useState } from "react";
import { useReactFlow } from "@xyflow/react";
import { NodeResizer } from "@xyflow/react";

function TextNode({ id, data, selected }) {
  const { updateNodeData } = useReactFlow();

  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(data.text || "");

  const startEditing = () => {
    setText(data.text || "");
    setIsEditing(true);
  };

  const saveText = () => {
    updateNodeData(id, { text });
    setIsEditing(false);
  };

  const cancelEditing = () => {
    setText(data.text || "");
    setIsEditing(false);
  };

  const textStyles = {
    color: data.textColor || "#ffffff",
    fontSize: `${data.fontSize || 16}px`,
    fontWeight: data.fontWeight || "400",
    fontFamily: data.fontFamily || "Arial",
    opacity: data.opacity ?? 1,
    textAlign: data.textAlign || "left",
  };

  return (
    <div
      className="relative w-full h-full"
      onDoubleClick={(event) => {
        event.stopPropagation();
        startEditing();
      }}
      style={{
        ...textStyles,
        width: "100%",
        height: "100%",
        background: "transparent",
        boxSizing: "border-box",
      }}
    >
      <NodeResizer
        isVisible={selected && !isEditing}
        minWidth={100}
        minHeight={40}
        color="#a78bfa"
      />

      {isEditing ? (
        <textarea
          autoFocus
          spellCheck={false}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onBlur={saveText}
          onPointerDown={(event) => event.stopPropagation()}
          onKeyDown={(event) => {
            event.stopPropagation();

            if (event.key === "Escape") {
              event.preventDefault();
              cancelEditing();
            }

            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              saveText();
            }
          }}
          className="nodrag nopan w-full h-full resize-none overflow-hidden border-none outline-none bg-transparent"
          style={{
            padding: "4px",
            margin: 0,
            font: "inherit",
            color: "inherit",
            textAlign: "inherit",
            lineHeight: 1.4,
            whiteSpace: "pre-wrap",
            overflowWrap: "break-word",
            overflow: "hidden",
            boxSizing: "border-box",
          }}
        />
      ) : (
        <div
          className="w-full h-full overflow-hidden"
          style={{
            padding: "4px",
            lineHeight: 1.4,
            whiteSpace: "pre-wrap",
            overflowWrap: "break-word",
            boxSizing: "border-box",
          }}
        >
          {data.text || "Double-click to edit"}
        </div>
      )}
    </div>
  );
}

export default TextNode;
