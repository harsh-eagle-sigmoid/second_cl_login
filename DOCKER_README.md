# Docker Setup for Fullstack Auth Application

This project includes Docker configuration to run both the frontend (Next.js) and backend (FastAPI) services together.

## Files Created

- `backend/Dockerfile` - Dockerfile for the FastAPI backend
- `frontend/Dockerfile` - Dockerfile for the Next.js frontend
- `docker-compose.yml` - Orchestrates both services
- `backend/.dockerignore` - Excludes unnecessary files from backend build
- `frontend/.dockerignore` - Excludes unnecessary files from frontend build

## Prerequisites

- Docker installed on your system
- Docker Compose installed
- A `.env` file in the root directory with your environment variables

## Environment Variables

Make sure your `.env` file contains:

```env
# Backend
COGNITO_REGION=your-region
COGNITO_USER_POOL_ID=your-pool-id
COGNITO_CLIENT_ID=your-client-id
AZURE_TENANT_ID=your-tenant-id
AZURE_CLIENT_ID=your-azure-client-id

# Frontend (if needed)
NEXT_PUBLIC_COGNITO_REGION=your-region
NEXT_PUBLIC_COGNITO_USER_POOL_ID=your-pool-id
NEXT_PUBLIC_COGNITO_CLIENT_ID=your-client-id
NEXT_PUBLIC_AZURE_CLIENT_ID=your-azure-client-id
NEXT_PUBLIC_AZURE_TENANT_ID=your-tenant-id
```

## Usage

### Build and Start Services

```bash
docker-compose up --build
```

This will:
- Build both frontend and backend Docker images
- Start both services
- Connect them on a shared Docker network

### Start Services (without rebuild)

```bash
docker-compose up
```

### Start Services in Detached Mode

```bash
docker-compose up -d
```

### Stop Services

```bash
docker-compose down
```

### View Logs

```bash
# All services
docker-compose logs

# Specific service
docker-compose logs backend
docker-compose logs frontend

# Follow logs
docker-compose logs -f
```

### Rebuild After Code Changes

```bash
docker-compose up --build
```

## Accessing the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Backend API Docs**: http://localhost:8000/docs (FastAPI Swagger UI)

## Network Configuration

Both services are connected via a Docker network (`fullstack-network`). The frontend can communicate with the backend using the service name `backend` on port `8000`.

## CORS Configuration

The backend CORS is configured to allow requests from:
- `http://localhost:3000` (for local development)
- `http://frontend:3000` (for Docker network communication)

You can customize this by setting the `ALLOWED_ORIGINS` environment variable in `docker-compose.yml`.

## Development vs Production

The current setup uses volumes for development (code changes are reflected immediately). For production:

1. Remove the `volumes` section from `docker-compose.yml`
2. Rebuild images: `docker-compose build --no-cache`
3. Use production-ready environment variables

## Troubleshooting

### Port Already in Use
If ports 3000 or 8000 are already in use, modify the port mappings in `docker-compose.yml`:
```yaml
ports:
  - "3001:3000"  # Use 3001 instead of 3000
```

### Environment Variables Not Loading
Ensure your `.env` file is in the root directory and contains all required variables.

### Build Failures
- Check that all dependencies are listed in `requirements.txt` (backend) and `package.json` (frontend)
- Clear Docker cache: `docker-compose build --no-cache`

