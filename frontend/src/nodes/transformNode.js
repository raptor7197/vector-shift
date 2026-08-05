// transformNode.js

import { Position } from 'reactflow';
import { BaseNode } from './baseNode';
import { useNodeField } from './useNodeField';

const indexFromId = (id) => Number(id.split('-').pop()) || 0;

export const TransformNode = ({ id }) => {
  const [operation, setOperation] = useNodeField(id, 'operation', 'uppercase');

  const handles = [
    { type: 'target', position: Position.Left, id: `${id}-input` },
    { type: 'source', position: Position.Right, id: `${id}-output` },
  ];

  return (
    <BaseNode title="Transform" sublabel="Reshape a value via an inline operation." index={indexFromId(id)} handles={handles}>
      <div className="node__field">
        <span className="node__field-label">Operation</span>
        <select className="node__select" value={operation} onChange={(e) => setOperation(e.target.value)}>
          <option value="uppercase">UPPERCASE</option>
          <option value="lowercase">lowercase</option>
          <option value="trim">Trim</option>
          <option value="json">Parse JSON</option>
        </select>
      </div>
    </BaseNode>
  );
}