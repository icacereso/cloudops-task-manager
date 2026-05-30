# CloudOps Task Manager

## Descripción

CloudOps Task Manager es una plataforma DevOps desplegada sobre AWS y Kubernetes que permite gestionar tareas operativas mediante una aplicación web moderna desarrollada con React, FastAPI y PostgreSQL.

El proyecto implementa buenas prácticas de Cloud Engineering, DevOps y Site Reliability Engineering (SRE), incluyendo automatización CI/CD, contenerización, monitoreo e infraestructura como código.

---

## Tecnologías Utilizadas

### Cloud

* AWS EC2
* Security Groups
* Red Virtual (VPC)

### Contenedores

* Docker
* Docker Compose

### Orquestación

* Kubernetes (K3s)

### Backend

* FastAPI
* SQLAlchemy
* PostgreSQL

### Frontend

* React
* Vite
* Nginx

### CI/CD

* GitHub
* GitHub Actions
* Docker Hub

### Monitoreo

* Prometheus
* Grafana

### Infraestructura como Código

* Terraform

---

## Arquitectura

Usuario
→ React Frontend

React Frontend
→ FastAPI REST API

FastAPI
→ PostgreSQL

GitHub
→ GitHub Actions

GitHub Actions
→ Docker Hub

Docker Hub
→ Kubernetes Deployment

Prometheus
→ Recolección de métricas

Grafana
→ Visualización de métricas

---

## Funcionalidades

* Gestión de tareas DevOps
* Crear tareas
* Editar tareas
* Completar tareas
* Eliminar tareas
* Dashboard React
* Filtros por estado
* Métricas operativas
* Persistencia en PostgreSQL
* Monitoreo con Prometheus y Grafana
* Despliegue automatizado mediante CI/CD

---

## Estructura del Proyecto

```text
app/
frontend/
k8s/
terraform/
monitoring/
.github/workflows/
```

---

## Ejecución Local

### Docker Compose

```bash
docker compose up --build
```

Frontend:

```text
http://localhost:5173
```

API:

```text
http://localhost:8000/docs
```

---

## Kubernetes

Aplicación desplegada en K3s utilizando:

* Deployment
* Service
* Persistent Volume Claim
* Secrets
* PostgreSQL
* Monitoring Stack

---

## CI/CD

Pipeline automatizado mediante GitHub Actions:

1. Push a main
2. Ejecución de pruebas
3. Construcción de imagen Docker
4. Publicación en Docker Hub
5. Despliegue automático en Kubernetes
6. Validación del rollout

---

## Monitoreo

### Prometheus

Recolección de métricas del clúster Kubernetes.

### Grafana

Visualización de métricas operativas mediante dashboards.

---

## Infraestructura como Código

Terraform permite aprovisionar infraestructura AWS utilizando código declarativo.

---

## Autor

Desarrollado por JACOMA

Ignacio Cáceres

Cloud Engineering • DevOps • SRE
