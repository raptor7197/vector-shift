// useSubmit.js
// Shared hook that posts the current pipeline to the backend and tracks
// submitting state. Used by the top-rail CTA.

import { useState, useCallback } from 'react';
import { useStore } from './store';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

export const useSubmit = () => {
  const [submitting, setSubmitting] = useState(false);
  const setLastResult = useStore((state) => state.setLastResult);

  const runAnalysis = useCallback(async () => {
    const { nodes, edges } = useStore.getState();
    const payload = {
      nodes: nodes.map(({ id, type, data }) => ({ id, type, data: data || {} })),
      edges: edges.map(({ source, target }) => ({ source, target })),
    };

    setSubmitting(true);
    try {
      const response = await fetch(`${BACKEND_URL}/pipelines/parse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Backend responded with status ${response.status}`);
      }

      const result = await response.json();
      setLastResult(result);
      alert(
        `Pipeline analysis:\n\n` +
          `Nodes: ${result.num_nodes}\n` +
          `Edges: ${result.num_edges}\n` +
          `DAG: ${result.is_dag ? 'Yes' : 'No'}`
      );
      return result;
    } catch (error) {
      alert(`Failed to submit pipeline: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  }, [setLastResult]);

  return { submitting, runAnalysis };
};