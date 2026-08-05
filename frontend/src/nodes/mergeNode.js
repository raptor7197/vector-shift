// mergeNode.js

import { Position } from 'reactflow';
import { BaseNode } from './baseNode';
import { useNodeField } from './useNodeField';

const indexFromId = (id) => Number(id.split('-').pop()) || 0;

export const MergeNode = ({ id }) => {
  const [strategy, setStrategy] = useNodeField(id, 'strategy', 'concat');

  const handles = [
    { type: 'target', position: Position.Left, id: `${id}-a`, style: { top: '30%' } },
    { type: 'target', position: Position.Left, id: `${id}-b`, style: { top: '70%' } },
    { type: 'source', position: Position.Right, id: `${id}-output` },
  ];

  return (
    <BaseNode title="Merge" sublabel="Combines two inputs by a strategy." index={indexFromId(id)} handles={handles}>
      <div className="node__field">
        <span className="node__field-label">Strategy</span>
        <select className="node__select" value={strategy} onChange={(e) => setStrategy(e.target.value)}>
          <option value="concat">Concat</option>
          <option value="sum">Sum</option>
          <option value="pick-a">Pick A</option>
          <option value="pick-b">Pick B</option>
        </select>
      </div>
    </BaseNode>
  );
}