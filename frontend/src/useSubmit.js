// useSubmit.js
// Shared hook that posts the current pipeline to the backend and tracks
// submitting state. Used by the top-rail CTA.

import { useState, useCallback, useRef } from 'react';
import { useStore } from './store';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
const REQUEST_TIMEOUT_MS = 10_000;

export const useSubmit = () => {
  const [submitting, setSubmitting] = useState(false);
  const inFlight = useRef(false);
  const setLastResult = useStore((state) => state.setLastResult);

  const runAnalysis = useCallback(async () => {
    if (inFlight.current) {
      return; // ignore double-clicks while a request is in flight
    }
    inFlight.current = true;

    const { nodes, edges } = useStore.getState();
    const payload = {
      nodes: nodes.map(({ id, type, data }) => ({ id, type, data: data || {} })),
      edges: edges.map(({ source, target }) => ({ source, target })),
    };

    setSubmitting(true);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch(`${BACKEND_URL}/pipelines/parse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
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
      if (error.name === 'AbortError') {
        alert('Pipeline analysis timed out. Please try again.');
      } else {
        alert(`Failed to submit pipeline: ${error.message}`);
      }
    } finally {
      clearTimeout(timeout);
      inFlight.current = false;
      setSubmitting(false);
    }
  }, [setLastResult]);

  return { submitting, runAnalysis };
};
