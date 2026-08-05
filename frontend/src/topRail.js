// topRail.js
// Editorial-style top navigation rail. Mirrors the "+1 / PROJECTS / SHOP"
// reference layout: brand mark left, caps nav center, live stats + CTA right.

import { useStore } from './store';
import { useSubmit } from './useSubmit';

export const TopRail = () => {
  const nodes = useStore((state) => state.nodes);
  const edges = useStore((state) => state.edges);
  const lastResult = useStore((state) => state.lastResult);
  const showNodeIndex = useStore((state) => state.showNodeIndex);
  const toggleNodeIndex = useStore((state) => state.toggleNodeIndex);
  const { submitting, runAnalysis } = useSubmit();

  const status = lastResult
    ? lastResult.is_dag
      ? { kind: 'ok', label: 'DAG' }
      : { kind: 'err', label: 'CYCLE' }
    : { kind: 'idle', label: 'IDLE' };

  return (
    <header className="top-rail">
      <div className="top-rail__brand">
        <span className="top-rail__brand-dot" />
        vs.
      </div>

      <nav className="top-rail__nav">
        <span className="top-rail__nav-item top-rail__nav-item--active">Pipelines</span>
        <span className="top-rail__nav-item">Library</span>
        <span className="top-rail__nav-item">Docs</span>
        <span className="top-rail__nav-item top-rail__nav-item--accent">v1</span>
      </nav>

      <div className="top-rail__right">
        <button
          className={`top-rail__toggle${showNodeIndex ? ' top-rail__toggle--active' : ''}`}
          type="button"
          onClick={toggleNodeIndex}
          title="Toggle node index labels"
        >
          <span className="top-rail__toggle-dot" />
          <span>Index {showNodeIndex ? 'on' : 'off'}</span>
        </button>

        <div className="top-rail__stats">
          <span className="top-rail__stat">
            <span className="top-rail__stat-value">{String(nodes.length).padStart(2, '0')}</span>
            <span>nodes</span>
          </span>
          <span className="top-rail__divider" />
          <span className="top-rail__stat">
            <span className="top-rail__stat-value">{String(edges.length).padStart(2, '0')}</span>
            <span>edges</span>
          </span>
          <span className="top-rail__divider" />
          <span className={`top-rail__status top-rail__status--${status.kind}`}>
            <span className="top-rail__status-dot" />
            {status.label}
          </span>
        </div>

        <button className="cta" type="button" onClick={runAnalysis} disabled={submitting}>
          {submitting ? (
            <>
              <span className="cta__sweep" aria-hidden="true" />
              <span className="cta__loading-text">
                <span>vs.</span>
              </span>
            </>
          ) : (
            <>
              <span>Run</span>
              <span className="cta__arrow">↗</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};