// useNodeField.js
// Binds a node's config field to the Zustand store, so field values live in
// node.data and survive re-renders (and are available to the backend on submit).

import { useCallback } from 'react';
import { useStore } from '../store';

export const useNodeField = (nodeId, fieldName, defaultValue) => {
  const value = useStore(
    useCallback(
      (state) =>
        state.nodes.find((node) => node.id === nodeId)?.data?.[fieldName] ?? defaultValue,
      [nodeId, fieldName, defaultValue]
    )
  );

  const setValue = useCallback(
    (fieldValue) => useStore.getState().updateNodeField(nodeId, fieldName, fieldValue),
    [nodeId, fieldName]
  );

  return [value, setValue];
};