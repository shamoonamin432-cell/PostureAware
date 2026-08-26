import os

# Test the paths
script_dir = os.path.dirname(os.path.abspath(__file__))
model_dir = os.path.join(script_dir, '..', 'models')
model_path = os.path.join(model_dir, 'knn_model.pkl')
encoder_path = os.path.join(model_dir, 'label_encoder.pkl')

print(f"Script dir: {script_dir}")
print(f"Model dir: {model_dir}")
print(f"Model path: {model_path}")
print(f"Encoder path: {encoder_path}")
print(f"Model exists: {os.path.exists(model_path)}")
print(f"Encoder exists: {os.path.exists(encoder_path)}")

# Try to load the models
try:
    import pickle
    with open(model_path, 'rb') as f:
        knn = pickle.load(f)
    print("Model loaded successfully!")
    print(f"Model type: {type(knn)}")
except Exception as e:
    print(f"Error loading model: {e}")
    import traceback
    traceback.print_exc()