
import os
import pickle
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="Subspace KNN ML Service")

# Load models ONCE at startup
MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models')
SCALER_PATH = os.path.join(MODEL_DIR, 'scaler_improved.pkl')
PCA_PATH = os.path.join(MODEL_DIR, 'pca_improved.pkl')
MODEL_PATH = os.path.join(MODEL_DIR, 'subspace_knn_improved.pkl')
ENCODER_PATH = os.path.join(MODEL_DIR, 'label_encoder_improved.pkl')

# Global variables to hold loaded models
scaler = None
pca = None
knn_model = None
label_encoder = None

# Load models on startup
@app.on_event("startup")
async def load_models():
    global scaler, pca, knn_model, label_encoder
    try:
        with open(SCALER_PATH, 'rb') as f:
            scaler = pickle.load(f)
        with open(PCA_PATH, 'rb') as f:
            pca = pickle.load(f)
        with open(MODEL_PATH, 'rb') as f:
            knn_model = pickle.load(f)
        with open(ENCODER_PATH, 'rb') as f:
            label_encoder = pickle.load(f)
        print("Subspace KNN Models loaded successfully!")
    except Exception as e:
        print(f"Failed to load Subspace KNN models: {e}")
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

def feature_engineering(fsr_values):
    """Add derived features to match the training data"""
    # fsr_values: [fsr1, fsr2, fsr3, fsr4, fsr5, fsr6, fsr7, fsr8, fsr9]
    fsr1, fsr2, fsr3, fsr4, fsr5, fsr6, fsr7, fsr8, fsr9 = fsr_values
    
    # Original features
    features = fsr_values.copy()
    
    # Basic stats
    fsr_sum = sum(fsr_values)
    fsr_mean = fsr_sum / len(fsr_values)
    fsr_std = (sum((x - fsr_mean) ** 2 for x in fsr_values) / len(fsr_values)) ** 0.5
    fsr_max = max(fsr_values)
    fsr_min = min(fsr_values)
    
    # Ratios
    left_sum = fsr1 + fsr2 + fsr3
    right_sum = fsr7 + fsr8 + fsr9
    front_sum = fsr1 + fsr4 + fsr7
    back_sum = fsr3 + fsr6 + fsr9
    epsilon = 1e-10
    left_ratio = left_sum / (fsr_sum + epsilon)
    right_ratio = right_sum / (fsr_sum + epsilon)
    front_ratio = front_sum / (fsr_sum + epsilon)
    back_ratio = back_sum / (fsr_sum + epsilon)
    
    # Append all features
    features.extend([
        fsr_sum, fsr_mean, fsr_std, fsr_max, fsr_min,
        left_ratio, right_ratio, front_ratio, back_ratio
    ])
    
    return features


@app.post("/predict")
async def predict(sensor_data: SensorData):
    try:
        # Extract raw sensor values
        raw_features = [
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
        
        # Apply feature engineering (add derived features)
        full_features = feature_engineering(raw_features)
        
        # Step 1: Scale features
        scaled_features = scaler.transform([full_features])
        
        # Step 2: Apply PCA
        pca_features = pca.transform(scaled_features)
        
        # Step 3: Predict
        prediction_encoded = knn_model.predict(pca_features)
        prediction = label_encoder.inverse_transform(prediction_encoded)[0]
        
        return {"posture": prediction}
    except Exception as e:
        print(f"Prediction error: {e}")
        import traceback
        traceback.print_exc()
        return {"posture": "Unknown"}

@app.get("/health")
async def health():
    return {
        "status": "ok",
        "models_loaded": all([
            scaler is not None,
            pca is not None,
            knn_model is not None,
            label_encoder is not None
        ])
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=5002)

