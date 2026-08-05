// baseNode.js
// Shared wrapper for all pipeline nodes. Layout, header, and Handle
// rendering are handled here so individual nodes only declare handles
// and body. Visual identity is set via CSS classes (`.node`).
// `style` is reserved for dynamic dimensions (e.g., auto-resize text nodes).

import { Handle } from 'reactflow';
import { useStore } from '../store';

export const BaseNode = ({ title, sublabel, index, handles = [], children, style }) => {
  const showIndex = useStore((state) => state.showNodeIndex);
  const indexLabel = typeof index === 'number' && showIndex ? `№${String(index).padStart(2, '0')}` : null;

  return (
    <div className="node" style={style}>
      <div className="node__header">
        <span className="node__title">{title}</span>
        {indexLabel && <span className="node__index">{indexLabel}</span>}
      </div>
      {sublabel && <div className="node__sublabel">{sublabel}</div>}
      <div className="node__body">{children}</div>

      {handles.map((handle) => (
        <Handle
          key={handle.id}
          type={handle.type}
          position={handle.position}
          id={handle.id}
          style={handle.style}
        />
      ))}
    </div>
  );
};