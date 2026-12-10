from pathlib import Path
import traceback
import uvicorn

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel
from starlette.concurrency import run_in_threadpool

from backend import run_travel_agent

BASE_DIR = Path(__file__).resolve().parent

app = FastAPI(title="TripMate AI", description="Your LangGraph AI Travel Companion", version="1.0.0")

app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")

templates = Jinja2Templates(directory=BASE_DIR / "templates")


class TravelRequest(BaseModel):
    user_input: str
    thread_id: str | None = None


@app.get("/", response_class=HTMLResponse)
def home(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="index.html",
    )


@app.post("/api/travel", response_class=JSONResponse)
async def create_travel_plan(payload: TravelRequest):
    user_input = payload.user_input.strip()
    if not user_input:
        raise HTTPException(
            status_code=422,
            detail="Please describe the trip you want to plan.",
        )

    return JSONResponse(
        content=await run_in_threadpool(
            run_travel_agent,
            user_input,
            payload.thread_id,
        )
    )

@app.get("/api/health")
async def health_check():
    return {"status": "ok",
            "message": "TripMate AI is running smoothly."}
    
@app.get("/favicon.ico")
async def favicon():
    return JSONResponse(content={})

if __name__ == "__main__":
    uvicorn.run(
        "app:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
    )