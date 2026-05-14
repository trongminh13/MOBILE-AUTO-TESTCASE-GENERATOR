# Docker Setup Guide

This guide covers how to build and run the Mobile Auto Testcase Generator application using Docker.

## Prerequisites

- Docker Desktop or Docker Engine installed
- Docker Compose installed (included with Docker Desktop)
- At least 4GB free disk space for images and containers
- Ports 3000, 5173, and 8000 available on your machine

## Project Architecture

The application consists of three main services:

```
┌─────────────────────────────────────────┐
│        Frontend (React + Vite)          │
│            Port: 5173                   │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│     Backend (Node.js + Express)         │
│            Port: 3000                   │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│   Agents (Python + FastAPI + LangGraph) │
│            Port: 8000                   │
└─────────────────────────────────────────┘
```

- **Frontend**: React application with Vite for UI development
- **Backend**: Node.js/Express gateway for API requests and file handling
- **Agents**: Python FastAPI service for AI-powered test generation with LangGraph

## Quick Start

### 1. Build Images

```bash
docker compose build
```

This command will:

- Download base images (node:20-alpine, python:3.11-slim)
- Install dependencies from package.json and requirements.txt
- Prepare all three service images

**First build time**: ~5-10 minutes (depending on internet speed)

### 2. Start Services

```bash
docker compose up -d
```

The `-d` flag runs services in the background (detached mode).

### 3. Verify Services Are Running

```bash
docker compose ps
```

Expected output:

```
NAME       IMAGE                      COMMAND              STATUS
backend    a20-app-155-backend        docker-entrypoint    Up 2 seconds
frontend   a20-app-155-frontend       serve -s dist...     Up 2 seconds
agents     a20-app-155-agents         python main.py       Up 2 seconds
```

### 4. Access the Application

- **Frontend UI**: <http://localhost:5173>
- **Backend API**: <http://localhost:3000>
- **Agents Service**: <http://localhost:8000/health> (health check)

### 5. Stop Services

```bash
docker compose down
```

To remove volumes and clean up completely:

```bash
docker compose down -v
```

## Common Commands

### View Logs

View logs from all services:

```bash
docker compose logs
```

View logs from a specific service:

```bash
docker compose logs backend
docker compose logs frontend
docker compose logs agents
```

Follow logs in real-time:

```bash
docker compose logs -f backend
```

### Rebuild Without Cache

If you need a fresh build (useful after dependency changes):

```bash
docker compose build --no-cache
```

### Run a Single Service

Start only the backend:

```bash
docker compose up -d backend
```

### Execute Commands in Running Container

Access backend container shell:

```bash
docker compose exec backend sh
```

Run a test in the agents container:

```bash
docker compose exec agents python -m pytest tests/
```

### Clean Up

Remove all stopped containers:

```bash
docker container prune
```

Remove unused images:

```bash
docker image prune
```

Remove everything (images, containers, volumes, networks):

```bash
docker system prune -a
```

## Environment Variables

Each service has an `.env.example` file with default configurations:

- **backend/.env.example**: Supabase keys, API URLs
- **frontend/.env.example**: API base URL configuration
- **agents/.env.example**: LLM API keys (OpenAI, Anthropic)

To customize:

1. Copy `.env.example` to `.env` in each service directory
2. Update values as needed
3. Restart services: `docker compose restart`

## Port Configuration

Default port mappings in `docker-compose.yml`:

| Service  | Container Port | Host Port |
| -------- | -------------- | --------- |
| Frontend | 5173           | 5173      |
| Backend  | 3000           | 3000      |
| Agents   | 8000           | 8000      |

To use different ports, edit `docker-compose.yml`:

```yaml
services:
  backend:
    ports:
      - "3000:3000"  # Host port changed to 3000
```

Then restart:

```bash
docker compose down && docker compose up -d
```

## Troubleshooting

### Port Already in Use

Error: `bind: Only one usage of each socket address`

Solution: Free up the port or change the mapping in `docker-compose.yml`

On Linux/macOS:

```bash
lsof -i :3000
kill -9 <PID>
```

On Windows (PowerShell):

```powershell
Get-NetTCPConnection -LocalPort 3000
```

### Container Exits Immediately

Check logs:

```bash
docker compose logs backend
```

Common causes:

- Missing environment variables
- Invalid dependencies in package.json
- Application crash on startup

### Slow Build

First build takes time due to:

- Large base images (Python, Node.js)
- Downloading dependencies from npm and pip
- Network speed

Subsequent builds are faster due to Docker layer caching.

### Out of Disk Space

Check Docker disk usage:

```bash
docker system df
```

Clean up:

```bash
docker system prune -a
```

## Development Workflow

### Hot Reload for Backend

The `docker-compose.yml` includes volume mounts for development:

```yaml
volumes:
  - ./backend/src:/app/src
```

Changes to `src/` are reflected instantly. For package.json changes, rebuild:

```bash
docker compose build backend && docker compose up -d backend
```

### Hot Reload for Agents

```yaml
volumes:
  - ./agents/src:/app/src
```

Same principle as backend. Modify files in `src/` and changes take effect.

### Frontend Build Output

Frontend Vite build output is in the container. To extract:

```bash
docker compose exec frontend sh -c "ls -la dist"
```

## Production Considerations

### Image Optimization

Current Dockerfiles use multi-stage builds for frontend to reduce size. For agents and backend, consider:

1. Use `.dockerignore` to exclude unnecessary files:

```
node_modules
__pycache__
.git
.env
tests
```

1. Non-root user (for security):

```dockerfile
RUN useradd -m appuser
USER appuser
```

### Resource Limits

Add resource constraints in `docker-compose.yml`:

```yaml
services:
  backend:
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 512M
        reservations:
          cpus: '0.5'
          memory: 256M
```

### Health Checks

Add health checks:

```yaml
services:
  backend:
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
```

## Deployment

### Push to Docker Hub

Login to Docker Hub:

```bash
docker login
```

Tag images:

```bash
docker tag a20-app-155-backend:latest yourusername/a20-app-155-backend:latest
```

Push:

```bash
docker push yourusername/a20-app-155-backend:latest
```

### Kubernetes Deployment

See `docs/kubernetes/` for Kubernetes manifests and deployment instructions.

## Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Reference](https://docs.docker.com/compose/compose-file/)
- [Best Practices for Node.js Dockerfiles](https://docs.docker.com/language/nodejs/build-images/)
- [Best Practices for Python Dockerfiles](https://docs.docker.com/language/python/build-images/)

## Support

For issues or questions:

1. Check logs: `docker compose logs <service>`
2. Review `.env` files for missing configuration
3. Ensure all ports (3000, 5173, 8000) are available
4. Verify Docker daemon is running
