// textNode.js

import { useState, useRef, useEffect } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './baseNode';
import { useNodeField } from './useNodeField';

const MIN_WIDTH = 240;
const MAX_WIDTH = 460;
const MIN_HEIGHT = 88;
const PADDING = 24;

const VARIABLE_REGEX = /{{\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*}}/g;

const indexFromId = (id) => Number(id.split('-').pop()) || 0;

export const TextNode = ({ id }) => {
  const [currText, setCurrText] = useNodeField(id, 'text', '{{input}}');
  const [dimensions, setDimensions] = useState({ width: MIN_WIDTH, minHeight: MIN_HEIGHT });
  const widthRef = useRef(null);
  const heightRef = useRef(null);

  useEffect(() => {
    const contentWidth = Math.min(
      MAX_WIDTH,
      Math.max(MIN_WIDTH, widthRef.current.offsetWidth + PADDING)
    );
    heightRef.current.style.width = `${contentWidth - PADDING}px`;
    const contentHeight = Math.max(MIN_HEIGHT, heightRef.current.offsetHeight + PADDING);
    setDimensions({ width: contentWidth, minHeight: contentHeight });
  }, [currText]);

  const variables = [
    ...new Set(Array.from(currText.matchAll(VARIABLE_REGEX)).map((match) => match[1])),
  ];

  const handles = [
    ...variables.map((variable, index) => ({
      type: 'target',
      position: Position.Left,
      id: `${id}-var-${variable}`,
      style: { top: `${((index + 1) * 100) / (variables.length + 1)}%` },
    })),
    { type: 'source', position: Position.Right, id: `${id}-output` },
  ];

  return (
    <BaseNode
      title="Text"
      sublabel="Inline text. {{variables}} become input handles."
      index={indexFromId(id)}
      handles={handles}
      style={dimensions}
    >
      <div className="node__field">
        <span className="node__field-label">
          Body
          {variables.length > 0 && <span className="node__meta"> · {variables.length} var{variables.length === 1 ? '' : 's'}</span>}
        </span>
        <textarea
          className="node__textarea"
          value={currText}
          onChange={(e) => setCurrText(e.target.value)}
          style={{ font: 'inherit' }}
        />
      </div>
      <div
        ref={widthRef}
        style={{ position: 'absolute', visibility: 'hidden', whiteSpace: 'pre', font: 'inherit' }}
      >
        {currText}
      </div>
      <div
        ref={heightRef}
        style={{
          position: 'absolute',
          visibility: 'hidden',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          font: 'inherit',
        }}
      >
        {currText}
      </div>
    </BaseNode>
  );
}