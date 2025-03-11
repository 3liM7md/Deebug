# --------------------------- DATA LOADING ---------------------------
 # These following imports are SHOWN IN UI (Users can add more imports below but this will always be shown as default)
import pandas as pd 
import numpy as np
import os
from sklearn.model_selection import train_test_split 

def load_data(filepath):  # FIXED LINE (User cannot change)
    """Load data from CSV file."""
    try:
        df = pd.read_csv(filepath)  # FIXED LINE (User cannot change)
        
        # MANDATORY: User must define features (X), but they can choose any column(s)
        X = df[['Feature_1', 'Feature_2']]  # "X=" is FIXED, but user can modify feature selection however they want
        
        # NO LABEL REQUIRED FOR UNSUPERVISED LEARNING
        Y = None  # FIXED LINE (User cannot change)
        
        # USER CAN ADD MULTIPLE LINES BELOW FOR PREPROCESSING (E.G., SCALING, ENCODING, AUGMENTATION)
        # .............
        # .............
        # .............
        
        # FIXED LOGIC: Splitting Data (User can only modify test_size & random_state)
        X_train, X_temp = train_test_split(X, test_size=0.3, random_state=42)  # FIXED (User can modify test_size and random_state only)
        X_val, X_test = train_test_split(X_temp, test_size=0.5, random_state=42)  # FIXED (User can modify test_size and random_state only)
        return (X_train, X_val, X_test)
    
    except Exception as e:
        print(f"Error loading file: {e}")
        return None, None, None  # FIXED RETURN FORMAT (User cannot change)

# --------------------------- MODEL DEFINITION ---------------------------
 # These following imports are SHOWN IN UI (Users can add more imports below but this will always be shown as default)
import tensorflow as tf
import pandas as pd
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense  
from io import StringIO
import sys

def build_model():  # FIXED LINE (User cannot change)
    """Define the DNN model."""
    model = Sequential([  # FIXED LINE (User cannot remove Sequential but can add layers inside)
        # For unsupervised learning, output dimension should match input dimension
        Dense(4, input_dim=2, kernel_initializer='uniform', activation='relu'),
        Dense(3, kernel_initializer='uniform', activation='relu'),
        Dense(2, kernel_initializer='uniform', activation='sigmoid')  # Output dim matches input dim
    ])

    # FIXED LINES BELOW (User cannot change)
    summary_str = StringIO()
    original_stdout = sys.stdout
    sys.stdout = summary_str
    model.summary()
    sys.stdout = original_stdout
    with open('model_summary_before_training.txt', 'w') as f:
        f.write(summary_str.getvalue())
    
    return model 

# --------------------------- TRAINING CONFIGURATION ---------------------------
 # These following imports are SHOWN IN UI (Users can add more imports below but this will always be shown as default)
from tensorflow.keras.optimizers import Adam  
from CustomCallback import EnhancedLoggingCallback 

def train_model(model, data, labels, model_name):  # FIXED LINE (User cannot change)
    """Train the model with the given data."""
    
    # For unsupervised learning, use MSE loss and the input data as the target
    if labels is None:
        model.compile(loss='mse', optimizer=Adam(learning_rate=0.001), metrics=['mse'])
    else:
        model.compile(loss='binary_crossentropy', optimizer=Adam(learning_rate=0.001), metrics=['accuracy'])

    if labels is not None:
        X_train, X_test, Y_train, Y_test = train_test_split(data, labels, test_size=0.2, random_state=42)
    else:
        X_train, X_test = train_test_split(data, test_size=0.2, random_state=42)
        Y_train, Y_test = X_train, X_test  # Use input data as targets for unsupervised learning

    callback_filename = model_name + "_runtimeinfo.csv"
    train_dataset = tf.data.Dataset.from_tensor_slices((X_train, Y_train)).shuffle(10).batch(32)
    callback = EnhancedLoggingCallback(train_dataset, callback_filename)
    callback.verbose = True
    
    history = model.fit(train_dataset, epochs=3, verbose=1, 
                       validation_data=(X_test, Y_test), 
                       callbacks=[callback])
    
    return history, model, X_test, Y_test

# --------------------------- MODEL EVALUATION ---------------------------
 # These following imports are SHOWN IN UI (Users can add more imports below but this will always be shown as default)
from sklearn.metrics import mean_squared_error, mean_absolute_error
import numpy as np
import json
import csv

def evaluate_model(model, test_data, test_labels=None, history=None):
    """Evaluate the trained unsupervised autoencoder model using reconstruction metrics."""
    # Convert DataFrames to numpy arrays if needed
    if hasattr(test_data, 'values'):
        test_data = test_data.values
    
    # Get reconstructed data
    reconstructed_data = model.predict(test_data, verbose=0)
    
    # Calculate reconstruction metrics
    mse = mean_squared_error(test_data, reconstructed_data)
    mae = mean_absolute_error(test_data, reconstructed_data)
    rmse = np.sqrt(mse)
    
    # Calculate explained variance using numpy arrays
    total_variance = np.var(test_data.flatten())
    reconstruction_variance = np.var(reconstructed_data.flatten())
    explained_variance_ratio = reconstruction_variance / total_variance if total_variance != 0 else 0
    
    metrics = {
        'mean_squared_error': float(mse),
        'root_mean_squared_error': float(rmse),
        'mean_absolute_error': float(mae),
        'explained_variance_ratio': float(explained_variance_ratio)
    }
    
    metrics_csv_filename = "test_model_results.csv"
    with open(metrics_csv_filename, 'w', newline='') as f:
        writer = csv.writer(f)
        
        # Write training history if available
        if history and hasattr(history, 'history'):
            writer.writerow(['Training History'])
            writer.writerow(['epoch', 'loss', 'mse', 'val_loss', 'val_mse'])
            n_epochs = len(history.history['loss'])
            for epoch in range(n_epochs):
                writer.writerow([
                    epoch + 1,
                    history.history['loss'][epoch],
                    history.history['mse'][epoch],
                    history.history['val_loss'][epoch] if 'val_loss' in history.history else 'N/A',
                    history.history['val_mse'][epoch] if 'val_mse' in history.history else 'N/A'
                ])
            writer.writerow([])  # Empty row for separation
        
        # Write evaluation metrics
        writer.writerow(['Evaluation Metrics'])
        writer.writerow(['Metric', 'Value'])
        for key, value in metrics.items():
            writer.writerow([key, value])
        
        # Add reconstruction examples
        writer.writerow([])
        writer.writerow(['Example Reconstructions (First 5 samples)'])
        writer.writerow(['Sample', 'Original', 'Reconstructed', 'Absolute Error'])
        for i in range(min(5, len(test_data))):
            orig = test_data[i]
            recon = reconstructed_data[i]
            error = np.abs(orig - recon)
            writer.writerow([
                f'Sample {i+1}',
                np.array2string(orig, precision=4),
                np.array2string(recon, precision=4),
                np.array2string(error, precision=4)
            ])
    
    return metrics

# --------------------------- VISUALIZATION ---------------------------
 # These following imports are SHOWN IN UI (Users can add more imports below but this will always be shown as default)
import matplotlib.pyplot as plt  

def visualize_results(history): 
    """Visualize training results."""
    plt.figure(figsize=(10, 5))
    
    # Plot MSE
    plt.subplot(1, 2, 1)
    plt.plot(history.history['mse'], label='Train MSE')
    if 'val_mse' in history.history:
        plt.plot(history.history['val_mse'], label='Val MSE')
    plt.title('Training & Validation MSE')
    plt.xlabel('Epoch')
    plt.ylabel('Mean Squared Error')
    plt.legend()
    
    # Plot Loss
    plt.subplot(1, 2, 2)
    plt.plot(history.history['loss'], label='Train Loss')
    if 'val_loss' in history.history:
        plt.plot(history.history['val_loss'], label='Val Loss')
    plt.title('Training & Validation Loss')
    plt.xlabel('Epoch')
    plt.ylabel('Loss')
    plt.legend()
    
    plt.tight_layout()
    plt.savefig('training_history.png')
    plt.close()

# --------------------------- MAIN EXECUTION ---------------------------
import pandas as pd
if __name__ == "__main__":
    csv_filepath = "unsupervised_dataset_test.csv"  # USER INPUT: File Path
    model_name = "test_model"  # User can change the model name
    # Rest of the following code is fixed and cannot be modified
    result = load_data(csv_filepath)  

    if result[0] is None:
        print("Error: Unable to load data. Exiting...")
    else:
        try:
            if len(result) == 3:  # Case without labels (Unsupervised Learning)
                X_train, X_val, X_test = result
                model = build_model()
                history, trained_model, X_test, _ = train_model(model, X_train, None, model_name)
                results = evaluate_model(trained_model, X_test, history=history)

                visualize_results(history)
                trained_model.save(model_name + '.h5')
                summary_str = StringIO()
                original_stdout = sys.stdout
                sys.stdout = summary_str
                trained_model.summary()
                sys.stdout = original_stdout
                with open('model_summary_after_training.txt', 'w') as f:
                    f.write(summary_str.getvalue())
            else:
                print("Error: Dataset is not suitable for unsupervised learning. Exiting...")
        except Exception as e:
            print(f"\nError during execution: {str(e)}")
            import traceback
            traceback.print_exc()