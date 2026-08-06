from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class PipelineNode(BaseModel):
    id: str
    type: str | None = None
    data: dict | None = None


class PipelineEdge(BaseModel):
    source: str
    target: str


class Pipeline(BaseModel):
    nodes: list[PipelineNode]
    edges: list[PipelineEdge]


def is_dag(nodes: list[PipelineNode], edges: list[PipelineEdge]) -> bool:
    node_ids = [node.id for node in nodes]
    if len(set(node_ids)) != len(node_ids):
        return False  # duplicate node ids -> invalid graph

    declared = set(node_ids)
    for edge in edges:
        if edge.source not in declared or edge.target not in declared:
            return False  # dangling edge -> not a valid pipeline

    indegree = {node_id: 0 for node_id in declared}
    adjacency = {node_id: [] for node_id in declared}

    for edge in edges:
        indegree[edge.target] += 1
        adjacency[edge.source].append(edge.target)

    queue = [node_id for node_id, degree in indegree.items() if degree == 0]
    processed = 0

    while queue:
        current = queue.pop()
        processed += 1
        for neighbor in adjacency[current]:
            indegree[neighbor] -= 1
            if indegree[neighbor] == 0:
                queue.append(neighbor)

    return processed == len(declared)


@app.get('/')
def read_root():
    return {'Ping': 'Pong'}


@app.post('/pipelines/parse')
def parse_pipeline(pipeline: Pipeline):
    return {
        'num_nodes': len(pipeline.nodes),
        'num_edges': len(pipeline.edges),
        'is_dag': is_dag(pipeline.nodes, pipeline.edges),
    }
