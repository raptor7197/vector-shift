// apiNode.js

import { Position } from 'reactflow';
import { BaseNode } from './baseNode';
import { useNodeField } from './useNodeField';

const indexFromId = (id) => Number(id.split('-').pop()) || 0;

export const APINode = ({ id }) => {
  const [method, setMethod] = useNodeField(id, 'method', 'GET');
  const [url, setUrl] = useNodeField(id, 'url', 'https://api.example.com');

  const handles = [
    { type: 'target', position: Position.Left, id: `${id}-config` },
    { type: 'source', position: Position.Right, id: `${id}-response` },
    { type: 'source', position: Position.Right, id: `${id}-error`, style: { top: '70%' } },
  ];

  return (
    <BaseNode title="API" sublabel="HTTP request with response + error outputs." index={indexFromId(id)} handles={handles}>
      <div className="node__field">
        <span className="node__field-label">Method</span>
        <select className="node__select" value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="GET">GET</option>
          <option value="POST">POST</option>
          <option value="PUT">PUT</option>
          <option value="DELETE">DELETE</option>
        </select>
      </div>
      <div className="node__field">
        <span className="node__field-label">URL</span>
        <input
          className="node__input"
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
      </div>
    </BaseNode>
  );
}