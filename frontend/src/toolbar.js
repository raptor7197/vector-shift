// toolbar.js

import { DraggableNode } from './draggableNode';
import { NODE_REGISTRY } from './nodes/registry';

export const PipelineToolbar = () => {
  return (
    <div className="toolbar">
      <div className="toolbar__label">
        <span className="toolbar__label-dot" />
        <span>Nodes</span>
      </div>
      <div className="toolbar__body">
        <span className="toolbar__hint">{'// drag onto canvas to place'}</span>
        <div className="palette">
          {NODE_REGISTRY.map(({ type, label }) => (
            <DraggableNode key={type} type={type} label={label} />
          ))}
        </div>
      </div>
    </div>
  );
};