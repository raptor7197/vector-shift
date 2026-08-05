// registry.js
// Single source of truth for node types. Add a node here and it appears
// in both the palette (toolbar) and the canvas (nodeTypes map).

import { InputNode } from './inputNode';
import { LLMNode } from './llmNode';
import { OutputNode } from './outputNode';
import { TextNode } from './textNode';
import { APINode } from './apiNode';
import { TransformNode } from './transformNode';
import { FilterNode } from './filterNode';
import { MergeNode } from './mergeNode';
import { DelayNode } from './delayNode';

export const NODE_REGISTRY = [
  { type: 'customInput', label: 'Input', component: InputNode },
  { type: 'llm', label: 'LLM', component: LLMNode },
  { type: 'customOutput', label: 'Output', component: OutputNode },
  { type: 'text', label: 'Text', component: TextNode },
  { type: 'api', label: 'API', component: APINode },
  { type: 'transform', label: 'Transform', component: TransformNode },
  { type: 'filter', label: 'Filter', component: FilterNode },
  { type: 'merge', label: 'Merge', component: MergeNode },
  { type: 'delay', label: 'Delay', component: DelayNode },
];