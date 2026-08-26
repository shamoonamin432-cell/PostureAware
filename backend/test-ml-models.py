
import os
import pickle
import pandas as pd

MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models')

# Load original model
original_model_path = os.path.join(MODEL_DIR, 'knn_model.pkl')
original_encoder_path = os.path.join(MODEL_DIR, 'label_encoder.pkl')

# Load improved model
improved_model_path = os.path.join(MODEL_DIR, 'subspace_knn_improved.pkl')
improved_scaler_path = os.path.join(MODEL_DIR, 'scaler_improved.pkl')
improved_pca_path = os.path.join(MODEL_DIR, 'pca_improved.pkl')
improved_encoder_path = os.path.join(MODEL_DIR, 'label_encoder_improved.pkl')

# Load dataset to get test samples
dataset_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dataset', 'posture_dataset_4_refined.csv')
df = pd.read_csv(dataset_path)

# Print some samples
print("Dataset samples:")
print(df[['fsr1', 'fsr2', 'fsr3', 'fsr4', 'fsr5', 'fsr6', 'fsr7', 'fsr8', 'fsr9', 'posture']].head(10))

print("\n--- Original Model ---")
try:
    with open(original_model_path, 'rb') as f:
        original_knn = pickle.load(f)
    with open(original_encoder_path, 'rb') as f:
        original_encoder = pickle.load(f)
    print("Original encoder classes:", original_encoder.classes_)
    
    # Test first sample
    test_sample = df.iloc[0][['fsr1', 'fsr2', 'fsr3', 'fsr4', 'fsr5', 'fsr6', 'fsr7', 'fsr8', 'fsr9']].values
    print(f"\nTest sample raw: {test_sample}")
    pred_encoded = original_knn.predict([test_sample])
    pred = original_encoder.inverse_transform(pred_encoded)
    print(f"Prediction (raw): {pred[0]}, Actual: {df.iloc[0]['posture']}")
    
except Exception as e:
    print("Error loading original model:", e)

print("\n--- Improved Model ---")
try:
    with open(improved_model_path, 'rb') as f:
        improved_knn = pickle.load(f)
    with open(improved_scaler_path, 'rb') as f:
        improved_scaler = pickle.load(f)
    with open(improved_pca_path, 'rb') as f:
        improved_pca = pickle.load(f)
    with open(improved_encoder_path, 'rb') as f:
        improved_encoder = pickle.load(f)
    print("Improved encoder classes:", improved_encoder.classes_)
    
    # Function to add features
    def add_features(sample):
        fsr1, fsr2, fsr3, fsr4, fsr5, fsr6, fsr7, fsr8, fsr9 = sample
        
        # Basic stats
        fsr_sum = sum(sample)
        fsr_mean = fsr_sum / len(sample)
        fsr_std = (sum((x - fsr_mean) ** 2 for x in sample) / len(sample)) ** 0.5
        fsr_max = max(sample)
        fsr_min = min(sample)
        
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
        
        features = list(sample) + [
            fsr_sum, fsr_mean, fsr_std, fsr_max, fsr_min,
            left_ratio, right_ratio, front_ratio, back_ratio
        ]
        return features
        
    # Test first sample
    test_sample = df.iloc[0][['fsr1', 'fsr2', 'fsr3', 'fsr4', 'fsr5', 'fsr6', 'fsr7', 'fsr8', 'fsr9']].values
    features = add_features(test_sample)
    scaled = improved_scaler.transform([features])
    pca = improved_pca.transform(scaled)
    pred_encoded = improved_knn.predict(pca)
    pred = improved_encoder.inverse_transform(pred_encoded)
    print(f"\nTest sample raw: {test_sample}")
    print(f"Prediction (raw): {pred[0]}, Actual: {df.iloc[0]['posture']}")
    
    # Test boosted sample (1.5x)
    test_sample_boosted = [x * 1.5 for x in test_sample]
    features_boosted = add_features(test_sample_boosted)
    scaled_boosted = improved_scaler.transform([features_boosted])
    pca_boosted = improved_pca.transform(scaled_boosted)
    pred_encoded_boosted = improved_knn.predict(pca_boosted)
    pred_boosted = improved_encoder.inverse_transform(pred_encoded_boosted)
    print(f"Test sample boosted 1.5x: {test_sample_boosted}")
    print(f"Prediction (boosted 1.5x): {pred_boosted[0]}, Actual: {df.iloc[0]['posture']}")
    
except Exception as e:
    print("Error loading improved model:", e)
    import traceback
    traceback.print_exc()
