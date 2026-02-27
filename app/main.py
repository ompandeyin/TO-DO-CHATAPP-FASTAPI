from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .config import settings
from .database import engine
from . import models
from .routers import auth, todos


def create_app() -> FastAPI:
    app = FastAPI(
        title="FastAPI TODO Chat App",
        version="2.0.0",
        description="A TODO app with chatbot-style frontend.",
    )

    # CORS
    origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]
    if origins:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=origins,
            allow_credentials=True,
            allow_methods=["*"],
            allow_headers=["*"],
        )

    # ✅ API Routers FIRST
    app.include_router(auth.router)
    app.include_router(todos.router)

    @app.get("/health")
    def health():
        return {"status": "ok"}

    # ✅ Frontend LAST (so it doesn't block /auth and /todos)
    app.mount("/web", StaticFiles(directory="web"), name="web")
    app.mount("/", StaticFiles(directory="web", html=True), name="frontend")

    return app


app = create_app()
models.Base.metadata.create_all(bind=engine)