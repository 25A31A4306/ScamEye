# ScamEYE v2.0 FastAPI + MuRIL Backend (Cloud Run / Docker)
# Uses Python 3.11-slim for full PyTorch + Hugging Face Transformers wheel support.
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PORT=8080 \
    APP_ENV=production \
    MODEL_DIR=/app/models/scameye-muril

WORKDIR /app

# Create non-root user for security
RUN useradd --create-home --shell /bin/bash appuser

COPY requirements.txt requirements-ml.txt ./
# Install FastAPI runtime; install requirements-ml.txt when deploying with a trained MuRIL checkpoint
ARG INSTALL_ML=false
RUN pip install --upgrade pip && \
    if [ "$INSTALL_ML" = "true" ]; then \
      pip install --index-url https://download.pytorch.org/whl/cpu "torch>=2.4,<3" && \
      pip install -r requirements-ml.txt; \
    else \
      pip install -r requirements.txt; \
    fi

COPY app ./app
COPY models ./models

RUN chown -R appuser:appuser /app
USER appuser

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD python -c "import os, urllib.request; urllib.request.urlopen(f'http://127.0.0.1:{os.getenv(\"PORT\",\"8080\")}/health', timeout=3)"

CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8080} --workers 1"]
