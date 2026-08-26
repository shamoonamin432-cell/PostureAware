import os
import pickle
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix

def main():
    try:
        # Define paths
        current_dir = os.path.dirname(os.path.abspath(__file__))
        dataset_path = os.path.join(os.path.dirname(current_dir), 'dataset', 'posture_dataset_4_refined.csv')
        models_dir = current_dir
        
        print("Dataset path:", dataset_path)
        print("Models directory:", models_dir)
        
        # Create models directory if it doesn't exist
        os.makedirs(models_dir, exist_ok=True)
        
        # Load dataset
        print("\nLoading dataset...")
        if not os.path.exists(dataset_path):
            raise FileNotFoundError(f"Dataset not found at {dataset_path}")
        
        df = pd.read_csv(dataset_path)
        print(f"Dataset loaded successfully. Shape: {df.shape}")
        print(f"Columns: {df.columns.tolist()}")
        
        # Define features and target
        feature_columns = ['fsr1', 'fsr2', 'fsr3', 'fsr4', 'fsr5', 'fsr6', 'fsr7', 'fsr8', 'fsr9']
        target_column = 'posture'
        
        # Check if all required columns exist
        missing_features = [col for col in feature_columns if col not in df.columns]
        if missing_features:
            raise ValueError(f"Missing feature columns: {missing_features}")
        if target_column not in df.columns:
            raise ValueError(f"Target column '{target_column}' not found in dataset")
        
        X = df[feature_columns].values
        y = df[target_column].values
        
        # Encode labels
        print("\nEncoding labels...")
        label_encoder = LabelEncoder()
        y_encoded = label_encoder.fit_transform(y)
        print(f"Classes found: {label_encoder.classes_}")
        
        # Split data
        print("\nSplitting data into train and test sets...")
        X_train, X_test, y_train, y_test = train_test_split(
            X, y_encoded,
            test_size=0.2,
            random_state=42,
            stratify=y_encoded
        )
        print(f"Training set size: {len(X_train)}, Test set size: {len(X_test)}")
        
        # Train KNN classifier
        print("\nTraining KNeighborsClassifier...")
        knn = KNeighborsClassifier(n_neighbors=5)
        knn.fit(X_train, y_train)
        
        # Predict and evaluate
        print("\nEvaluating model...")
        y_pred = knn.predict(X_test)
        accuracy = accuracy_score(y_test, y_pred)
        
        print("\n" + "="*50)
        print(f"MODEL PERFORMANCE:")
        print(f"Accuracy: {accuracy:.4f}")
        print("="*50)
        print("\nClassification Report:")
        print(classification_report(y_test, y_pred, target_names=label_encoder.classes_))
        
        # Confusion matrix
        print("\nConfusion Matrix:")
        cm = confusion_matrix(y_test, y_pred)
        print(cm)
        
        # Save model and encoder
        knn_path = os.path.join(models_dir, 'knn_model.pkl')
        encoder_path = os.path.join(models_dir, 'label_encoder.pkl')
        
        print("\nSaving model and encoder...")
        with open(knn_path, 'wb') as f:
            pickle.dump(knn, f)
        with open(encoder_path, 'wb') as f:
            pickle.dump(label_encoder, f)
        
        print(f"Model saved to: {knn_path}")
        print(f"Label encoder saved to: {encoder_path}")
        print("\nTraining completed successfully!")
        
    except Exception as e:
        print(f"\nERROR OCCURRED: {str(e)}")
        import traceback
        print("\nFull traceback:")
        traceback.print_exc()
        return False
    
    return True

if __name__ == "__main__":
    main()
