
import os
import pickle
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.decomposition import PCA
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import (
    accuracy_score, classification_report, confusion_matrix,
    precision_score, recall_score, f1_score
)

def feature_engineering(df):
    """Add derived features to the dataset"""
    df = df.copy()
    feature_cols = ['fsr1', 'fsr2', 'fsr3', 'fsr4', 'fsr5', 'fsr6', 'fsr7', 'fsr8', 'fsr9']
    
    # Basic stats
    df['fsr_sum'] = df[feature_cols].sum(axis=1)
    df['fsr_mean'] = df[feature_cols].mean(axis=1)
    df['fsr_std'] = df[feature_cols].std(axis=1)
    df['fsr_max'] = df[feature_cols].max(axis=1)
    df['fsr_min'] = df[feature_cols].min(axis=1)
    
    # Ratios
    df['left_ratio'] = (df['fsr1'] + df['fsr2'] + df['fsr3']) / (df['fsr_sum'] + 1e-10)
    df['right_ratio'] = (df['fsr7'] + df['fsr8'] + df['fsr9']) / (df['fsr_sum'] + 1e-10)
    df['front_ratio'] = (df['fsr1'] + df['fsr4'] + df['fsr7']) / (df['fsr_sum'] + 1e-10)
    df['back_ratio'] = (df['fsr3'] + df['fsr6'] + df['fsr9']) / (df['fsr_sum'] + 1e-10)
    
    return df

def main():
    try:
        # Define paths
        current_dir = os.path.dirname(os.path.abspath(__file__))
        dataset_path = os.path.join(current_dir, 'dataset', 'posture_dataset_4_refined.csv')
        models_dir = os.path.join(current_dir, 'models')
        
        # Create models directory if it doesn't exist
        os.makedirs(models_dir, exist_ok=True)
        
        # Load dataset
        print("Loading dataset...")
        if not os.path.exists(dataset_path):
            raise FileNotFoundError(f"Dataset not found at {dataset_path}")
        
        df = pd.read_csv(dataset_path)
        print(f"Dataset loaded successfully. Shape: {df.shape}")
        
        # Feature engineering
        print("\nPerforming feature engineering...")
        df = feature_engineering(df)
        print(f"Dataset after feature engineering: {df.shape}")
        
        # Define features (including new ones) and target
        feature_columns = ['fsr1', 'fsr2', 'fsr3', 'fsr4', 'fsr5', 'fsr6', 'fsr7', 'fsr8', 'fsr9',
                          'fsr_sum', 'fsr_mean', 'fsr_std', 'fsr_max', 'fsr_min',
                          'left_ratio', 'right_ratio', 'front_ratio', 'back_ratio']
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
        
        # Step 1: Standardize features
        print("\nStandardizing features...")
        scaler = StandardScaler()
        X_train_scaled = scaler.fit_transform(X_train)
        X_test_scaled = scaler.transform(X_test)
        
        # Step 2: Apply PCA
        print("\nApplying PCA...")
        pca = PCA(n_components=0.95)
        X_train_pca = pca.fit_transform(X_train_scaled)
        X_test_pca = pca.transform(X_test_scaled)
        print(f"Original features: {X_train_scaled.shape[1]}")
        print(f"PCA components: {X_train_pca.shape[1]}")
        print(f"Explained variance ratio: {np.sum(pca.explained_variance_ratio_):.4f}")
        
        # Step 3: Hyperparameter tuning with GridSearchCV
        print("\nPerforming hyperparameter tuning...")
        param_grid = {
            'n_neighbors': [3, 5, 7, 9, 11, 13],
            'weights': ['uniform', 'distance'],
            'metric': ['euclidean', 'manhattan', 'minkowski']
        }
        
        knn = KNeighborsClassifier()
        grid_search = GridSearchCV(
            knn, param_grid, 
            cv=5, scoring='accuracy',
            n_jobs=-1
        )
        grid_search.fit(X_train_pca, y_train)
        
        print(f"Best parameters: {grid_search.best_params_}")
        print(f"Best cross-validation accuracy: {grid_search.best_score_:.4f}")
        
        # Use best model
        best_knn = grid_search.best_estimator_
        
        # Predict and evaluate
        print("\nEvaluating improved model...")
        y_pred = best_knn.predict(X_test_pca)
        accuracy = accuracy_score(y_test, y_pred)
        
        print("\n" + "="*50)
        print(f"IMPROVED SUBSPACE KNN MODEL PERFORMANCE:")
        print(f"Accuracy: {accuracy:.4f}")
        print("="*50)
        print("\nClassification Report:")
        print(classification_report(y_test, y_pred, target_names=label_encoder.classes_))
        
        # Confusion matrix
        print("\nConfusion Matrix:")
        cm = confusion_matrix(y_test, y_pred)
        print(cm)
        
        # Save all components
        print("\nSaving improved models and components...")
        scaler_path = os.path.join(models_dir, 'scaler_improved.pkl')
        pca_path = os.path.join(models_dir, 'pca_improved.pkl')
        improved_knn_path = os.path.join(models_dir, 'subspace_knn_improved.pkl')
        encoder_path = os.path.join(models_dir, 'label_encoder_improved.pkl')
        
        with open(scaler_path, 'wb') as f:
            pickle.dump(scaler, f)
        with open(pca_path, 'wb') as f:
            pickle.dump(pca, f)
        with open(improved_knn_path, 'wb') as f:
            pickle.dump(best_knn, f)
        with open(encoder_path, 'wb') as f:
            pickle.dump(label_encoder, f)
        
        print(f"Scaler saved to: {scaler_path}")
        print(f"PCA saved to: {pca_path}")
        print(f"Improved KNN model saved to: {improved_knn_path}")
        print(f"Label encoder saved to: {encoder_path}")
        print("\nImproved model training completed successfully!")
        
    except Exception as e:
        print(f"\nERROR OCCURRED: {str(e)}")
        import traceback
        print("\nFull traceback:")
        traceback.print_exc()
        return False
    
    return True

if __name__ == "__main__":
    main()

