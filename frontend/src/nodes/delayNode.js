// delayNode.js

import { Position } from 'reactflow';
import { BaseNode } from './baseNode';
import { useNodeField } from './useNodeField';

const indexFromId = (id) => Number(id.split('-').pop()) || 0;

export const DelayNode = ({ id }) => {
  const [delayMs, setDelayMs] = useNodeField(id, 'delayMs', '1000');

  const handles = [
    { type: 'target', position: Position.Left, id: `${id}-input` },
    { type: 'source', position: Position.Right, id: `${id}-output` },
  ];

  return (
    <BaseNode title="Delay" sublabel="Holds the value for N milliseconds before passing it on." index={indexFromId(id)} handles={handles}>
      <div className="node__field">
        <span className="node__field-label">Delay (ms)</span>
        <input
          className="node__input"
          type="number"
          value={delayMs}
          min="0"
          onChange={(e) => setDelayMs(e.target.value)}
        />
      </div>
    </BaseNode>
  );
}