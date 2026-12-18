FROM node:22-slim AS frontend-builder

WORKDIR /frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build


FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

COPY requirements.txt ./
RUN pip install --no-cache-dir --requirement requirements.txt

RUN addgroup --system app && adduser --system --ingroup app app

COPY --chown=app:app . .
COPY --from=frontend-builder --chown=app:app /frontend/dist ./frontend/dist

USER app

EXPOSE 8000

CMD ["sh", "-c", "alembic upgrade head && if [ \"${SEED_DEV_DATA:-0}\" = \"1\" ]; then python scripts/seed_dev_data.py; fi && exec uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000} --proxy-headers --forwarded-allow-ips='*'"]
