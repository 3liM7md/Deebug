# --------------------------- DATA LOADING ---------------------------
# These following imports are SHOWN IN UI (Users can add more imports below but this will always be shown as default)
import pandas as pd 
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
        
        # MANDATORY: User must define Y (label)
        Y = df['Label'] if 'Label' in df.columns else None  # "Y=" is FIXED, but user can modify how they select labels
        
        # USER CAN ADD MULTIPLE LINES BELOW FOR PREPROCESSING (E.G., SCALING, ENCODING, AUGMENTATION)
        # .............
        # .............
        # .............
        
        # FIXED LOGIC: Splitting Data (User can only modify test_size & random_state)
        X_train, X_temp, Y_train, Y_temp = train_test_split(X, Y, test_size=0.3, random_state=42)  # FIXED (User can modify test_size and random_state only)
        X_val, X_test, Y_val, Y_test = train_test_split(X_temp, Y_temp, test_size=0.5, random_state=42)  # FIXED (User can modify test_size and random_state only)
        return (X_train, Y_train, X_val, Y_val, X_test, Y_test)
    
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

        # USER CAN ADD MULTIPLE LAYERS INSIDE SEQUENTIAL([...])
        # USER CAN MODIFY PARAMETERS INSIDE EACH LAYER (E.G., ACTIVATION, NEURONS, INITIALIZER, ETC., add more parameters if needed)
        Dense(2, input_dim=2, kernel_initializer='uniform', activation='sigmoid'),
        Dense(3, kernel_initializer='uniform', activation='sigmoid'),
        # ........
        # ........
        Dense(1, kernel_initializer='uniform', activation='sigmoid')  # LAST OUTPUT LAYER MUST BE FIXED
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

    model.compile(loss='binary_crossentropy', optimizer=Adam(learning_rate=0.001), metrics=['accuracy'])  
    # FIXED LINE, BUT USER CAN MODIFY: LOSS FUNCTION, OPTIMIZER, LEARNING RATE, AND METRICS
    # model.compile(loss='____', optimizer=____(learning_rate=____), metrics=['____']) 

    if labels is not None:
        X_train, X_test, Y_train, Y_test = train_test_split(data, labels, test_size=0.2, random_state=42)  # FIXED (User can modify test_size & random_state only)
    else:
        X_train, X_test = train_test_split(data, test_size=0.2, random_state=42)  # FIXED (User can modify test_size & random_state only)
        Y_train, Y_test = None, None  # FIXED (Y is None if no labels exist)

    callback_filename = model_name + "_runtimeinfo.csv"  # FIXED LINE (User cannot change)
    train_dataset = tf.data.Dataset.from_tensor_slices((X_train, Y_train if Y_train is not None else X_train)).shuffle(10).batch(32)   # user can only add/change the shuffle size and batch size
    callback = EnhancedLoggingCallback(train_dataset, callback_filename)     # FIXED LINE
    callback.verbose = True  # FIXED LINE 
    # Following line is fixed, but user can modify the values of EPOCHS & VERBOSE 
    history = model.fit(train_dataset, epochs=3, verbose=1, validation_data=(X_test, Y_test) if Y_train is not None else None, callbacks=[callback])  
    return history, model, X_test, Y_test  # FIXED LINE (User cannot change)

# --------------------------- MODEL EVALUATION ---------------------------
# These following imports are SHOWN IN UI (Users can add more imports below but this will always be shown as default)
from sklearn.metrics import confusion_matrix, precision_recall_fscore_support, roc_auc_score, accuracy_score 
import json
import csv
# Following parts are fixed and cannot be modified
def evaluate_model(model, test_data, test_labels, history=None):
    """Evaluate the trained supervised model and save detailed metrics."""
    loss, accuracy = model.evaluate(test_data, test_labels, verbose=0)
    predictions = model.predict(test_data, verbose=0)
    predicted_labels = (predictions > 0.5).astype(int)
    
    metrics = {
        'loss': float(loss),
        'accuracy': float(accuracy)
    }
    
    if test_labels is not None:
        precision, recall, f1, _ = precision_recall_fscore_support(test_labels, predicted_labels, average='macro')
        auc_score = roc_auc_score(test_labels, predictions) if len(set(test_labels)) > 1 else None
        
        metrics.update({
            'precision': float(precision),
            'recall': float(recall),
            'f1_score': float(f1),
            'auc_roc': float(auc_score) if auc_score is not None else None,
            'confusion_matrix': confusion_matrix(test_labels, predicted_labels).tolist()
        })
    
        # Save metrics to CSV
        metrics_csv_filename = "test_model_results.csv"
        with open(metrics_csv_filename, 'w', newline='') as f:
            writer = csv.writer(f)
            if history and hasattr(history, 'history'):
                writer.writerow(['Epoch Metrics'])
                writer.writerow(['epoch', 'train_loss', 'train_accuracy', 'val_loss', 'val_accuracy'])
                
                n_epochs = len(history.history['loss'])
                for epoch in range(n_epochs):
                    writer.writerow([
                        epoch + 1,
                        history.history['loss'][epoch],
                        history.history['accuracy'][epoch],
                        history.history['val_loss'][epoch] if 'val_loss' in history.history else 'N/A',
                        history.history['val_accuracy'][epoch] if 'val_accuracy' in history.history else 'N/A'
                    ])
                writer.writerow([])
            
            # Then write the final evaluation metrics
            writer.writerow(['Final Evaluation Metrics'])
            writer.writerow(['Metric', 'Value'])
            for metric, value in metrics.items():
                if metric != 'confusion_matrix':  
                    writer.writerow([metric, value])
            
            # Add confusion matrix at the end
            writer.writerow([])
            writer.writerow(['Confusion Matrix'])
            cm = metrics['confusion_matrix']
            for row in cm:
                writer.writerow(row)
    
    return metrics

# --------------------------- VISUALIZATION ---------------------------
import matplotlib.pyplot as plt  # SHOWN IN UI (Users can add more imports below)

def visualize_results(history): # user can modify the visualization part inside this function and add more visualization parts
    """Visualize training results."""
    plt.figure()
    plt.plot(history.history['accuracy'], label='Train Accuracy')
    if 'val_accuracy' in history.history:
        plt.plot(history.history['val_accuracy'], label='Val Accuracy')
    plt.plot(history.history['loss'], label='Train Loss')
    if 'val_loss' in history.history:
        plt.plot(history.history['val_loss'], label='Val Loss')

    plt.title('Training & Validation Accuracy/Loss')
    plt.xlabel('Epoch')
    plt.ylabel('Value')
    plt.legend()
    plt.close()  # Close the figure to free memory

# --------------------------- MAIN EXECUTION ---------------------------
import pandas as pd
if __name__ == "__main__":
    csv_filepath = "supervised_dataset_test.csv"  # USER INPUT: File Path
    model_name = "test_model"  # USER Can change the Model Name
    # Rest of the following code is fixed and cannot be modified
    result = load_data(csv_filepath)  

    if result[0] is None:
        print("Error: Unable to load data. Exiting...")
    else:
        try:
            if len(result) == 6:  # Case with labels (Supervised Learning)
                X_train, Y_train, X_val, Y_val, X_test, Y_test = result
                model = build_model()
                history, trained_model, X_test, Y_test = train_model(model, X_train, Y_train, model_name)
                results = evaluate_model(trained_model, X_test, Y_test, history=history)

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
                print("Error: Dataset is not suitable for supervised learning. Exiting...")
        except Exception as e:
            print(f"\nError during execution: {str(e)}")
            import traceback
            traceback.print_exc()