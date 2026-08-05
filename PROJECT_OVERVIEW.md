# VectorShift — Frontend Technical Assessment

## Project Overview

A minimal **visual pipeline builder** (node-based workflow editor) built for the VectorShift frontend technical assessment. Users can drag-and-drop nodes (Input, LLM, Output, Text) onto a canvas, connect them with edges, and (intended) submit the pipeline to a backend for analysis.

The project is a monorepo-style folder containing two independent apps:

| Folder      | Stack                          | Purpose                                      |
|-------------|--------------------------------|----------------------------------------------|
| `frontend/` | React 18 + ReactFlow + Zustand | Interactive drag-and-drop pipeline editor    |
| `backend/`  | Python + FastAPI               | `/pipelines/parse` endpoint (stub, to be built) |

---

## Repository Layout

```
vec-shift-yc/
├── VectorShift - Frontend Technical Assessment Instructions.pdf   # assignment spec
├── backend/
│   └── main.py                     # FastAPI app — GET /, GET /pipelines/parse (stub)
└── frontend/                        # Create React App (react-scripts 5)
    ├── package.json                 # deps: reactflow ^11.8.3, zustand, react 18
    ├── public/
    └── src/
        ├── index.js                 # React entry, mounts <App/>
        ├── index.css                # minimal global base styles
        ├── App.js                   # composes Toolbar + UI + SubmitButton
        ├── toolbar.js               # Palette of draggable nodes (PipelineToolbar)
        ├── draggableNode.js         # Reusable draggable palette tile (DraggableNode)
        ├── ui.js                    # ReactFlow canvas (PipelineUI) w/ drop handling
        ├── store.js                 # Zustand global store (nodes, edges, actions)
        ├── submit.js                # SubmitButton — placeholder (no backend call yet)
        └── nodes/
            ├── inputNode.js         # Input node — name/type (Text|File), 1 source handle
            ├── llmNode.js           # LLM node — 2 target handles + 1 source handle
            ├── outputNode.js        # Output node — name/type, 1 target handle
            └── textNode.js          # Text node — text field, 1 source handle
```

---

## Current Implementation — How It Works (As-Supplied)

### 1. Frontend (React + ReactFlow + Zustand)

**Component flow:**

- **`src/index.js`** → mounts `<App/>` → renders:
  - `PipelineToolbar` — top palette with 4 draggable tiles (Input, LLM, Output, Text)
  - `PipelineUI` — the ReactFlow canvas
  - `SubmitButton` — submit UI (currently a no-op)

**Drag & drop (Node creation):**
- `DraggableNode` (`draggableNode.js`) sets `dataTransfer` payload `{ nodeType }` via the custom MIME type `application/reactflow`.
- `PipelineUI.onDrop` (`ui.js`) reads the payload, projects the mouse position onto the canvas grid (`snapGrid` = 20px), generates a unique ID via `getNodeID(type)` (e.g. `text-1`), builds the node object, and calls `addNode(newNode)` in the store.
- `nodeTypes` mapping in `ui.js` binds ReactFlow types → React components: `customInput→InputNode`, `llm→LLMNode`, `customOutput→OutputNode`, `text→TextNode`.

**State management (`src/store.js` — Zustand):**
- `nodes[]`, `edges[]`
- `getNodeID(type)` — per-type incrementing counter for deterministic IDs
- `addNode(node)` — append to nodes
- `onNodesChange` / `onEdgesChange` — delegate to ReactFlow's `applyNodeChanges` / `applyEdgeChanges`
- `onConnect` — creates a `smoothstep` edge, animated, with arrow marker
- `updateNodeField(nodeId, fieldName, fieldValue)` — merges field into node `data` (defined but not currently wired into node components)

Note: `getInitNodeData` in `ui.js` only seeds `{ id, nodeType }`; field edits currently live in **local component state**, so they are not persisted to the store.

**Node components (`src/nodes/`):**
- Each is a 200×80 bordered box with inline styles; all style logic is duplicated across the four files (the exact bloat Part 1 asks to fix).
- **InputNode** — settable `Name`, `Type` select (Text/File), one source handle on the right (`{id}-value`).
- **LLMNode** — two target handles on the left (`-system` @ 33%, `-prompt` @ 66%) and one source handle on the right (`-response`).
- **OutputNode** — one target handle on the left (`-value`), settable `Name`/`Type` (Text/Image).
- **TextNode** — text input field (default `{{input}}`), one source handle on the right (`-output`).

### 2. Backend (FastAPI)

`backend/main.py`:
- `GET /` → `{"Ping": "Pong"}`
- `GET /pipelines/parse` → returns hard-coded `{"status": "parsed"}`. Accepts a `pipeline` form field but does **not** parse it. No computation of nodes/edges, no DAG check.

Run: `cd backend && uvicorn main:app --reload`

---

## Architecture Diagram (Current State)

```mermaid
flowchart LR
    subgraph Browser ["Frontend (React 18 + ReactFlow + Zustand)"]
        App["App.js"]
        Toolbar["PipelineToolbar (toolbar.js)"]
        DragNode["DraggableNode (draggableNode.js)"]
        UI["PipelineUI (ui.js)<br/>ReactFlow canvas + drop handler"]
        Store["Zustand store (store.js)<br/>nodes[], edges[], actions"]
        N_In["InputNode"]
        N_LLM["LLMNode"]
        N_Out["OutputNode"]
        N_Txt["TextNode"]
        Submit["SubmitButton (submit.js)"]

        App --> Toolbar
        App --> UI
        App --> Submit
        Toolbar --> DragNode
        DragNode -- "dataTransfer {nodeType}" --> UI
        UI <--> Store
        Store -- "nodeTypes mapping" --> N_In
        Store -- "nodeTypes mapping" --> N_LLM
        Store -- "nodeTypes mapping" --> N_Out
        Store -- "nodeTypes mapping" --> N_Txt
    end

    subgraph Backend ["Backend (FastAPI)"]
        P["main.py<br/>GET /pipelines/parse (stub)"]
    end

    Submit -. "POST nodes+edges (NOT implemented)" .-> P
    P -. "alert num_nodes/num_edges/is_dag (NOT implemented)" .-> Submit
```

---

## Data-Flow Diagram for the Drag-and-Drop Interaction

```mermaid
sequenceDiagram
    participant P as Palette (DraggableNode)
    participant C as Canvas (PipelineUI)
    participant S as Zustand Store
    participant R as ReactFlow

    P->>C: dragstart → setData('application/reactflow', {nodeType})
    C->>C: dragover → preventDefault, dropEffect='move'
    C->>C: drop → project(clientX/Y) onto grid, getNodeID(type)
    C->>S: addNode({id, type, position, data})
    S->>R: nodes updated → re-render node widget
    R->>C: onConnect → addEdge(smoothstep, animated, arrow)
    S->>S: onNodesChange / onEdgesChange → applyNode/EdgeChanges
```

---

## Assignment Requirements (From the PDF) — Current Status

The assessment has **four parts**. Everything below is still **TODO**.

| Part | Requirement | Current Status | Gap |
|------|-------------|----------------|-----|
| **1 — Node Abstraction** | Abstract shared node logic into a reusable base to speed up adding new nodes; then **create 5 new demo nodes** using it | `nodes/` are 4 copy-pasted files with duplicated markup/styles | Build a shared node scaffold/base component; register 5 extra node types in toolbar + nodeTypes map |
| **2 — Styling** | Apply an appealing, unified design (VectorShift-inspired OK; any lib allowed) | Only inline `border: 1px solid black` boxes; plain default styling | Full visual overhaul: palette, canvas, nodes, handles, submit button |
| **3 — Text Node Logic** | (a) Text node **auto-resizes width/height** as text is entered; (b) typing a valid JS identifier in `{{ }}` (e.g. `{{input}}`) auto-creates a **source→target handle** on the left per variable | Static 200×80 box; single output handle only | Auto-resize + dynamic variable handles (regex-parse `{{...}}`, keep handles in sync as text changes) |
| **4 — Backend Integration** | (a) `submit.js` POSTs pipeline `nodes` + `edges` to `/pipelines/parse`; (b) backend returns `{num_nodes, num_edges, is_dag}` and checks DAG; (c) frontend shows an alert with those values | Button is a no-op; endpoint returns `{"status":"parsed"}` | Wire fetch/POST on submit; implement node/edge parsing + DAG check (e.g. Kahn's algorithm / DFS cycle detection) in FastAPI; show `alert()` with results |

**Acceptance criterion (final deliverable):** user builds a pipeline, clicks Submit, and receives an alert containing `num_nodes`, `num_edges`, and `is_dag`.

---

## Run Instructions

```bash
# Frontend
cd frontend
npm i
npm start            # http://localhost:3000

# Backend (separate terminal)
cd backend
uvicorn main:app --reload    # http://localhost:8000
```

---

## Key Takeaways

1. The frontend is a working **drag-and-drop pipeline canvas**; architecture is clean (component → store → ReactFlow) and easy to extend.
2. The four node files scream for **DRY-ing** — this is exactly what Part 1 targets.
3. Node `data` is not really centralized in the store; node-edit state lives locally in each component — a design decision worth addressing while introducing the abstraction.
4. Backend and SubmitButton are **stubs** awaiting Part 4 implementation.
5. `fastapi`, `python-multipart` (for form parsing), and CORS middleware will likely be needed for the backend to accept POSTs from the CRA dev server (`localhost:3000`).