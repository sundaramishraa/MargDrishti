from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from services import model, video
from routes.detect import router

@asynccontextmanager
async def lifespan(_app):
    model.load()
    print("AI model status:", model.status())
    yield

app = FastAPI(title="MargDrishti AI Service", version="1.0", lifespan=lifespan)
app.include_router(router)
app.mount("/outputs", StaticFiles(directory=video.OUTPUT_DIR), name="outputs")

@app.api_route("/health", methods=["GET", "HEAD"])
def health():
    return model.status()
