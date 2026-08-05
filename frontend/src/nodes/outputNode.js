// outputNode.js

import { Position } from 'reactflow';
import { BaseNode } from './baseNode';
import { useNodeField } from './useNodeField';

const indexFromId = (id) => Number(id.split('-').pop()) || 0;

export const OutputNode = ({ id }) => {
  const [currName, setCurrName] = useNodeField(id, 'outputName', id.replace('customOutput-', 'out_'));
  const [outputType, setOutputType] = useNodeField(id, 'outputType', 'Text');

  const handles = [
    { type: 'target', position: Position.Left, id: `${id}-value` },
  ];

  return (
    <BaseNode title="Output" sublabel="Emits the final value out of the pipeline." index={indexFromId(id)} handles={handles}>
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
        <select className="node__select" value={outputType} onChange={(e) => setOutputType(e.target.value)}>
          <option value="Text">Text</option>
          <option value="Image">Image</option>
        </select>
      </div>
    </BaseNode>
  );
}