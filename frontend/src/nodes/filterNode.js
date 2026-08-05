// filterNode.js

import { Position } from 'reactflow';
import { BaseNode } from './baseNode';
import { useNodeField } from './useNodeField';

const indexFromId = (id) => Number(id.split('-').pop()) || 0;

export const FilterNode = ({ id }) => {
  const [field, setField] = useNodeField(id, 'field', 'value');
  const [operator, setOperator] = useNodeField(id, 'operator', '>');
  const [threshold, setThreshold] = useNodeField(id, 'threshold', '0');

  const handles = [
    { type: 'target', position: Position.Left, id: `${id}-input` },
    { type: 'source', position: Position.Right, id: `${id}-pass`, style: { top: '30%' } },
    { type: 'source', position: Position.Right, id: `${id}-reject`, style: { top: '70%' } },
  ];

  return (
    <BaseNode title="Filter" sublabel="Branches into pass / reject by a predicate." index={indexFromId(id)} handles={handles}>
      <div className="node__field">
        <span className="node__field-label">Field</span>
        <input
          className="node__input"
          type="text"
          value={field}
          onChange={(e) => setField(e.target.value)}
        />
      </div>
      <div className="node__field">
        <span className="node__field-label">Operator</span>
        <select className="node__select" value={operator} onChange={(e) => setOperator(e.target.value)}>
          <option value=">">&gt;</option>
          <option value="<">&lt;</option>
          <option value="==">==</option>
          <option value="!=">!=</option>
          <option value="contains">contains</option>
        </select>
      </div>
      <div className="node__field">
        <span className="node__field-label">Threshold</span>
        <input
          className="node__input"
          type="text"
          value={threshold}
          onChange={(e) => setThreshold(e.target.value)}
        />
      </div>
    </BaseNode>
  );
}