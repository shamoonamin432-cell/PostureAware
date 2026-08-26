
import os
import pickle

MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models')
ENCODER_PATH = os.path.join(MODEL_DIR, 'label_encoder_improved.pkl')

with open(ENCODER_PATH, 'rb') as f:
    label_encoder = pickle.load(f)

print("Label encoder classes:", label_encoder.classes_)
