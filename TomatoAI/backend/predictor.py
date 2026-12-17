import tensorflow as tf
import numpy as np
import json
from pathlib import Path

# Lokasi folder utama proyek
BASE_DIR = Path(__file__).resolve().parent.parent

# Lokasi model dan class mapping
MODEL_PATH = BASE_DIR / "efficientnetb0_tomato_final.keras"
CLASS_PATH = BASE_DIR / "class_mapping.json"

# Ukuran gambar sesuai proses training
IMG_SIZE = (224, 224)

# Load model
print("Memuat model EfficientNetB0...")
model = tf.keras.models.load_model(MODEL_PATH)
print("Model berhasil dimuat!")

# Load class mapping
with open(CLASS_PATH, "r", encoding="utf-8") as file:
    class_mapping = json.load(file)

index_to_class = class_mapping["index_to_class"]


def predict_image(image):

    # Konversi gambar menjadi RGB
    image = image.convert("RGB")

    # Resize gambar sesuai ukuran training
    image = image.resize(IMG_SIZE)

    # Konversi gambar menjadi array
    image_array = np.array(image, dtype=np.float32)

    # Tambahkan dimensi batch
    image_array = np.expand_dims(image_array, axis=0)

    # Prediksi menggunakan EfficientNetB0
    predictions = model.predict(image_array, verbose=0)[0]

    # Ambil indeks kelas dengan probabilitas tertinggi
    predicted_index = int(np.argmax(predictions))

    # Ambil nama kelas prediksi
    predicted_class = index_to_class[str(predicted_index)]

    # Ambil confidence kelas tertinggi
    confidence = float(predictions[predicted_index]) * 100

    # Siapkan probabilitas seluruh kelas
    all_probabilities = []

    for index, probability in enumerate(predictions):

        class_name = index_to_class[str(index)]

        all_probabilities.append({
            "class_name": class_name,
            "probability": round(float(probability) * 100, 4)
        })

    # Urutkan berdasarkan probabilitas tertinggi
    all_probabilities.sort(
        key=lambda x: x["probability"],
        reverse=True
    )

    return {
        "prediction": predicted_class,
        "confidence": round(confidence, 2),
        "all_probabilities": all_probabilities
    }