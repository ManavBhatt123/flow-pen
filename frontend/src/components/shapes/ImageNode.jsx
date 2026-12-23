import { memo } from "react";
import { NodeResizer } from "@xyflow/react";

function ImageNode({ data, selected }) {
  return (
    <div className="relative h-full w-full">
      <NodeResizer
        isVisible={Boolean(selected)}
        keepAspectRatio
        minWidth={60}
        minHeight={45}
        lineClassName="!border-violet-500"
        handleClassName="!h-2.5 !w-2.5 !rounded-sm !border-2 !border-white !bg-violet-500"
      />
      <img
        src={data.src}
        alt={data.fileName || "Canvas image"}
        draggable={false}
        className="block h-full w-full select-none rounded-sm object-fill"
        style={{ pointerEvents: "none" }}
      />
    </div>
  );
}

export default memo(ImageNode);
