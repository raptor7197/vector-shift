// llmNode.js

import { Position } from 'reactflow';
import { BaseNode } from './baseNode';

const indexFromId = (id) => Number(id.split('-').pop()) || 0;

export const LLMNode = ({ id }) => {
  const handles = [
    { type: 'target', position: Position.Left, id: `${id}-system`, style: { top: `${100 / 3}%` } },
    { type: 'target', position: Position.Left, id: `${id}-prompt`, style: { top: `${200 / 3}%` } },
    { type: 'source', position: Position.Right, id: `${id}-response` },
  ];

  return (
    <BaseNode title="LLM" sublabel="Sends system + prompt to a language model." index={indexFromId(id)} handles={handles}>
      <span className="node__note">System + prompt → response.</span>
    </BaseNode>
  );
}