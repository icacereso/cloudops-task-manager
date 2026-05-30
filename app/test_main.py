from fastapi.testclient import TestClient
from main import app, Base, engine

Base.metadata.create_all(bind=engine)

client = TestClient(app)

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

def test_list_tasks():
    response = client.get("/tasks")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_create_task():
    payload = {
        "title": "Probar pipeline CI",
        "owner": "QA Team",
        "priority": "medium",
        "status": "pending"
    }

    response = client.post("/tasks", json=payload)

    assert response.status_code == 200

    data = response.json()
    assert data["title"] == "Probar pipeline CI"
    assert data["owner"] == "QA Team"