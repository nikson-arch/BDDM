from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, UnidentifiedImageError
from io import BytesIO

from backend.predictor import predict_image

app = FastAPI(
    title="Tomato Disease Detection",
    description="Klasifikasi penyakit daun tomat menggunakan EfficientNetB0",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Tomato Disease Detection API is running!"
    }


@app.post("/predict")
async def predict(file: UploadFile = File(...)):

    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="File harus berupa gambar."
        )

    try:
        contents = await file.read()
        image = Image.open(BytesIO(contents))

        result = predict_image(image)

        return {
            "success": True,
            "result": result
        }

    except (UnidentifiedImageError, OSError):
        raise HTTPException(
            status_code=400,
            detail="Gambar tidak valid atau tidak dapat dibaca."
        )