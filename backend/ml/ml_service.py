import os
import pickle
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="Posture ML Service")

# Load models ONCE at startup
MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models')
MODEL_PATH = os.path.join(MODEL_DIR, 'knn_model.pkl')
ENCODER_PATH = os.path.join(MODEL_DIR, 'label_encoder.pkl')

# Global variables to hold loaded models
knn_model = None
label_encoder = None

# Load models on startup
@app.on_event("startup")
async def load_models():
    global knn_model, label_encoder
    try:
        with open(MODEL_PATH, 'rb') as f:
            knn_model = pickle.load(f)
        with open(ENCODER_PATH, 'rb') as f:
            label_encoder = pickle.load(f)
        print("ML Models loaded successfully!")
    except Exception as e:
        print(f"Failed to load ML models: {e}")
        raise

class SensorData(BaseModel):
    fsr1: float
    fsr2: float
    fsr3: float
    fsr4: float
    fsr5: float
    fsr6: float
    fsr7: float
    fsr8: float
    fsr9: float

@app.post("/predict")
async def predict(sensor_data: SensorData):
    try:
        # Extract sensor values in order
        features = [
            sensor_data.fsr1,
            sensor_data.fsr2,
            sensor_data.fsr3,
            sensor_data.fsr4,
            sensor_data.fsr5,
            sensor_data.fsr6,
            sensor_data.fsr7,
            sensor_data.fsr8,
            sensor_data.fsr9
        ]
        
        # Predict
        prediction_encoded = knn_model.predict([features])
        prediction = label_encoder.inverse_transform(prediction_encoded)[0]
        
        return {"posture": prediction}
    except Exception:
        return {"posture": "Unknown"}

@app.get("/health")
async def health():
    return {"status": "ok", "models_loaded": knn_model is not None and label_encoder is not None}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=5001)
