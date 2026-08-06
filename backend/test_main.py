from fastapi.testclient import TestClient

from main import app, is_dag, PipelineNode, PipelineEdge

client = TestClient(app)


def test_ping():
    response = client.get('/')
    assert response.status_code == 200
    assert response.json() == {'Ping': 'Pong'}


def _node(node_id):
    return PipelineNode(id=node_id)


def _edge(source, target):
    return PipelineEdge(source=source, target=target)


def test_empty_pipeline_is_dag():
    assert is_dag([], []) is True


def test_single_node_is_dag():
    assert is_dag([_node('a')], []) is True


def test_linear_pipeline_is_dag():
    nodes = [_node('a'), _node('b'), _node('c')]
    edges = [_edge('a', 'b'), _edge('b', 'c')]
    assert is_dag(nodes, edges) is True


def test_cycle_is_not_dag():
    nodes = [_node('a'), _node('b')]
    edges = [_edge('a', 'b'), _edge('b', 'a')]
    assert is_dag(nodes, edges) is False


def test_longer_cycle_is_not_dag():
    nodes = [_node('a'), _node('b'), _node('c'), _node('d')]
    edges = [_edge('a', 'b'), _edge('b', 'c'), _edge('c', 'd'), _edge('d', 'a')]
    assert is_dag(nodes, edges) is False


def test_self_loop_is_not_dag():
    assert is_dag([_node('a')], [_edge('a', 'a')]) is False


def test_duplicate_edges_still_dag():
    nodes = [_node('a'), _node('b')]
    edges = [_edge('a', 'b'), _edge('a', 'b')]
    assert is_dag(nodes, edges) is True


def test_dangling_edge_reference_is_rejected():
    assert is_dag([_node('a')], [_edge('a', 'missing')]) is False


def test_duplicate_node_ids_are_rejected():
    assert is_dag([_node('a'), _node('a')], []) is False


def test_parse_endpoint_rejects_dangling_edge():
    payload = {
        'nodes': [{'id': 'a'}],
        'edges': [{'source': 'a', 'target': 'ghost'}],
    }
    response = client.post('/pipelines/parse', json=payload)
    assert response.status_code == 200
    assert response.json()['is_dag'] is False


def test_diamond_is_dag():
    nodes = [_node('a'), _node('b'), _node('c'), _node('d')]
    edges = [_edge('a', 'b'), _edge('a', 'c'), _edge('b', 'd'), _edge('c', 'd')]
    assert is_dag(nodes, edges) is True


def test_parse_endpoint_counts_and_dag():
    payload = {
        'nodes': [
            {'id': 'customInput-1', 'type': 'customInput', 'data': {'inputName': 'x'}},
            {'id': 'text-1', 'type': 'text', 'data': {'text': '{{input}}'}},
            {'id': 'customOutput-1', 'type': 'customOutput', 'data': {}},
        ],
        'edges': [
            {'source': 'customInput-1', 'target': 'text-1'},
            {'source': 'text-1', 'target': 'customOutput-1'},
        ],
    }
    response = client.post('/pipelines/parse', json=payload)
    assert response.status_code == 200
    assert response.json() == {'num_nodes': 3, 'num_edges': 2, 'is_dag': True}


def test_parse_endpoint_detects_cycle():
    payload = {
        'nodes': [{'id': 'a'}, {'id': 'b'}],
        'edges': [{'source': 'a', 'target': 'b'}, {'source': 'b', 'target': 'a'}],
    }
    response = client.post('/pipelines/parse', json=payload)
    assert response.status_code == 200
    assert response.json() == {'num_nodes': 2, 'num_edges': 2, 'is_dag': False}


def test_parse_endpoint_rejects_malformed_payload():
    response = client.post('/pipelines/parse', json={'nodes': [{'id': 'a'}], 'edges': [{'source': 'a'}]})
    assert response.status_code == 422


def test_parse_endpoint_rejects_empty_node_id():
    response = client.post('/pipelines/parse', json={'nodes': [{'id': ''}], 'edges': []})
    assert response.status_code == 422


def test_parse_endpoint_rejects_overlong_node_id():
    response = client.post('/pipelines/parse', json={'nodes': [{'id': 'x' * 129}], 'edges': []})
    assert response.status_code == 422


def test_parse_endpoint_rejects_overlong_node_type():
    response = client.post('/pipelines/parse', json={'nodes': [{'id': 'a', 'type': 'x' * 129}], 'edges': []})
    assert response.status_code == 422


def test_parse_endpoint_rejects_too_many_edges():
    payload = {
        'nodes': [{'id': f'n{i}'} for i in range(5)],
        'edges': [{'source': f'n{i % 5}', 'target': f'n{(i + 1) % 5}'} for i in range(50_001)],
    }
    response = client.post('/pipelines/parse', json=payload)
    assert response.status_code == 422
