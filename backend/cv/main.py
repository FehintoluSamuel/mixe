"""FastAPI entry point for Mixe's internal computer-vision service.

The service is deliberately internal: Core queues work, calls this API, and stores
the advisory result in Postgres. Browsers never call it directly.
"""

from fastapi import FastAPI

app = FastAPI(title="Mixe CV Service", version="0.1.0")


@app.get("/health")
def health():
    """Report that the CV worker process is alive."""
    return {"status": "ok"}
