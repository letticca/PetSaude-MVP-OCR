from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import ocr

app = FastAPI()

# Configure CORS to allow requests from the frontend (adjust origins if needed)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ocr.router)

@app.get("/")
def root():
    return {"status": "API rodando"}