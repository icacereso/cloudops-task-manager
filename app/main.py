from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def root():
    return {"message": "CloudOps Task Manager Running"}

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/tasks")
def tasks():
    return {
        "tasks": [
            {"id": 1, "title": "Deploy Kubernetes"},
            {"id": 2, "title": "Configure CI/CD"}
        ]
    }