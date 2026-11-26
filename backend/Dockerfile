# syntax=docker/dockerfile:1

FROM python:3.13-slim AS base

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

RUN groupadd --system appgroup && useradd --system --gid appgroup --home-dir /app appuser

COPY --link requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY --link app ./app

RUN chown -R appuser:appgroup /app

USER appuser

EXPOSE 8000

FROM base AS dev

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]

FROM base AS production

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
