// inputNode.js

import { Position } from 'reactflow';
import { BaseNode } from './baseNode';
import { useNodeField } from './useNodeField';

const indexFromId = (id) => Number(id.split('-').pop()) || 0;

export const InputNode = ({ id }) => {
  const [currName, setCurrName] = useNodeField(id, 'inputName', id.replace('customInput-', 'in_'));
  const [inputType, setInputType] = useNodeField(id, 'inputType', 'Text');

  const handles = [
    { type: 'source', position: Position.Right, id: `${id}-value` },
  ];

  return (
    <BaseNode title="Input" sublabel="Defines a variable passed into the pipeline." index={indexFromId(id)} handles={handles}>
      <div className="node__field">
        <span className="node__field-label">Name</span>
        <input
          className="node__input"
          type="text"
          value={currName}
          onChange={(e) => setCurrName(e.target.value)}
        />
      </div>
      <div className="node__field">
        <span className="node__field-label">Type</span>
        <select className="node__select" value={inputType} onChange={(e) => setInputType(e.target.value)}>
          <option value="Text">Text</option>
          <option value="File">File</option>
        </select>
      </div>
    </BaseNode>
  );
}