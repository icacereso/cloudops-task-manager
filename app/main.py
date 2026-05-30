import os
from typing import List, Optional

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from sqlalchemy import Boolean, Column, Integer, String, create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://cloudops:cloudops123@db:5432/cloudopsdb"
)

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)

Base = declarative_base()

class TaskDB(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    owner = Column(String, nullable=False)
    priority = Column(String, nullable=False, default="medium")
    status = Column(String, nullable=False, default="pending")
    completed = Column(Boolean, default=False)

class TaskCreate(BaseModel):
    title: str
    owner: str
    priority: str = "medium"
    status: str = "pending"

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    owner: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    completed: Optional[bool] = None

class Task(BaseModel):
    id: int
    title: str
    owner: str
    priority: str
    status: str
    completed: bool

    class Config:
        from_attributes = True

app = FastAPI(title="CloudOps Task Manager")

import time

@app.on_event("startup")
def startup():

    for _ in range(20):
        try:
            Base.metadata.create_all(bind=engine)
            break
        except Exception:
            time.sleep(2)

    db = SessionLocal()

    if db.query(TaskDB).count() == 0:
        demo_tasks = [
            TaskDB(title="Revisar estado del cluster Kubernetes", owner="SRE Team", priority="high", status="in_progress"),
            TaskDB(title="Validar pipeline CI/CD", owner="DevOps Team", priority="high", status="pending"),
            TaskDB(title="Monitorear dashboards de Grafana", owner="Monitoring Team", priority="medium", status="pending"),
            TaskDB(title="Revisar alertas de Prometheus", owner="SRE Team", priority="medium", status="pending"),
            TaskDB(title="Verificar reglas del Security Group", owner="Cloud Engineering", priority="high", status="pending"),
        ]
        db.add_all(demo_tasks)
        db.commit()

    db.close()

@app.get("/")
def root():
    return {
        "message": "CloudOps Task Manager Running",
        "environment": "AWS Kubernetes",
        "database": "PostgreSQL"
    }

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/tasks", response_model=List[Task])
def list_tasks():
    db = SessionLocal()
    tasks = db.query(TaskDB).all()
    db.close()
    return tasks

@app.get("/tasks/{task_id}", response_model=Task)
def get_task(task_id: int):
    db = SessionLocal()
    task = db.query(TaskDB).filter(TaskDB.id == task_id).first()
    db.close()

    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    return task

@app.post("/tasks", response_model=Task)
def create_task(task: TaskCreate):
    db = SessionLocal()
    new_task = TaskDB(**task.dict())
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    db.close()
    return new_task

@app.put("/tasks/{task_id}", response_model=Task)
def update_task(task_id: int, task_update: TaskUpdate):
    db = SessionLocal()
    task = db.query(TaskDB).filter(TaskDB.id == task_id).first()

    if not task:
        db.close()
        raise HTTPException(status_code=404, detail="Task not found")

    for key, value in task_update.dict(exclude_unset=True).items():
        setattr(task, key, value)

    db.commit()
    db.refresh(task)
    db.close()
    return task

@app.delete("/tasks/{task_id}")
def delete_task(task_id: int):
    db = SessionLocal()
    task = db.query(TaskDB).filter(TaskDB.id == task_id).first()

    if not task:
        db.close()
        raise HTTPException(status_code=404, detail="Task not found")

    db.delete(task)
    db.commit()
    db.close()
    return {"message": "Task deleted"}