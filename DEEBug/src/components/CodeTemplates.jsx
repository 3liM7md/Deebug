// CodeTemplates.jsx
import React, { useRef, useEffect } from "react";
import { Editor } from "@monaco-editor/react";

// Supervised Templates
const supervisedTemplates = {
    "data-preparation": `# Section: data-preparation
import pandas as pd
import numpy as np
import os
from sklearn.model_selection import train_test_split

def load_data(filepath):
    """Load data from CSV file."""
    try:
        df = pd.read_csv(filepath)
        
        # MANDATORY: User must define features (X)
        X = df[['Feature_1', 'Feature_2']]
        
        # MANDATORY: User must define Y (label)
        Y = df['Label'] if 'Label' in df.columns else None
        
        # USER CAN ADD PREPROCESSING HERE
        
        X_train, X_temp, Y_train, Y_temp = train_test_split(X, Y, test_size=0.3, random_state=42)
        X_val, X_test, Y_val, Y_test = train_test_split(X_temp, Y_temp, test_size=0.5, random_state=42)
        return (X_train, Y_train, X_val, Y_val, X_test, Y_test)
    except Exception as e:
        print(f"Error loading file: {e}")
        return None, None, None`,
    "model-definition": `# Section: model-definition
import tensorflow as tf
import pandas as pd
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense
from io import StringIO
import sys

def build_model():
    """Define the DNN model."""
    model = Sequential([
        Dense(2, input_dim=2, kernel_initializer='uniform', activation='sigmoid'),
        Dense(3, kernel_initializer='uniform', activation='sigmoid'),
        Dense(1, kernel_initializer='uniform', activation='sigmoid')
    ])
    
    summary_str = StringIO()
    original_stdout = sys.stdout
    sys.stdout = summary_str
    model.summary()
    sys.stdout = original_stdout
    with open('model_summary_before_training.txt', 'w') as f:
        f.write(summary_str.getvalue())
    
    return model`,
    "training-configuration": `# Section: training-configuration
from tensorflow.keras.optimizers import Adam
from CustomCallback import EnhancedLoggingCallback

def train_model(model, data, labels, model_name):
    """Train the model with the given data."""
    model.compile(loss='binary_crossentropy', optimizer=Adam(learning_rate=0.001), metrics=['accuracy'])
    
    if labels is not None:
        X_train, X_test = train_test_split(data, labels, test_size=0.2, random_state=42)
    else:
        X_train, X_test = train_test_split(data, test_size=0.2, random_state=42)
        Y_train, Y_test = None, None
    
    callback_filename = model_name + "_runtimeinfo.csv"
    train_dataset = tf.data.Dataset.from_tensor_slices((X_train, Y_train if Y_train is not None else X_train)).shuffle(10).batch(32)
    callback = EnhancedLoggingCallback(train_dataset, callback_filename)
    callback.verbose = True
    history = model.fit(train_dataset, epochs=3, verbose=1, validation_data=(X_test, Y_test) if Y_train is not None else None, callbacks=[callback])
    return history, model, X_test, Y_test`,
    "evaluation": `# Section: evaluation
from sklearn.metrics import confusion_matrix, precision_recall_fscore_support, roc_auc_score, accuracy_score
import json
import csv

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
            
            writer.writerow(['Final Evaluation Metrics'])
            writer.writerow(['Metric', 'Value'])
            for metric, value in metrics.items():
                if metric != 'confusion_matrix':
                    writer.writerow([metric, value])
            
            writer.writerow([])
            writer.writerow(['Confusion Matrix'])
            cm = metrics['confusion_matrix']
            for row in cm:
                writer.writerow(row)
    
    return metrics`,
    "visualization": `# Section: visualization
import matplotlib.pyplot as plt

def visualize_results(history):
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
    plt.close()`,
};

// Unsupervised Templates
const unsupervisedTemplates = {
    "data-preparation": `# Section: data-preparation
import pandas as pd
import numpy as np
import os
from sklearn.model_selection import train_test_split

def load_data(filepath):
    """Load data from CSV file."""
    try:
        df = pd.read_csv(filepath)
        
        # MANDATORY: User must define features (X)
        X = df[['Feature_1', 'Feature_2']]
        
        # NO LABEL REQUIRED FOR UNSUPERVISED LEARNING
        Y = None
        
        # USER CAN ADD PREPROCESSING HERE
        
        X_train, X_temp = train_test_split(X, test_size=0.3, random_state=42)
        X_val, X_test = train_test_split(X_temp, test_size=0.5, random_state=42)
        return (X_train, X_val, X_test)
    except Exception as e:
        print(f"Error loading file: {e}")
        return None, None, None`,
    "model-definition": `# Section: model-definition
import tensorflow as tf
import pandas as pd
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense
from io import StringIO
import sys

def build_model():
    """Define the DNN model."""
    model = Sequential([
        Dense(4, input_dim=2, kernel_initializer='uniform', activation='relu'),
        Dense(3, kernel_initializer='uniform', activation='relu'),
        Dense(2, kernel_initializer='uniform', activation='sigmoid')
    ])
    
    summary_str = StringIO()
    original_stdout = sys.stdout
    sys.stdout = summary_str
    model.summary()
    sys.stdout = original_stdout
    with open('model_summary_before_training.txt', 'w') as f:
        f.write(summary_str.getvalue())
    
    return model`,
    "training-configuration": `# Section: training-configuration
from tensorflow.keras.optimizers import Adam
from CustomCallback import EnhancedLoggingCallback

def train_model(model, data, labels, model_name):
    """Train the model with the given data."""
    if labels is None:
        model.compile(loss='mse', optimizer=Adam(learning_rate=0.001), metrics=['mse'])
    else:
        model.compile(loss='binary_crossentropy', optimizer=Adam(learning_rate=0.001), metrics=['accuracy'])
    
    if labels is not None:
        X_train, X_test, Y_train, Y_test = train_test_split(data, labels, test_size=0.2, random_state=42)
    else:
        X_train, X_test = train_test_split(data, test_size=0.2, random_state=42)
        Y_train, Y_test = X_train, X_test
    
    callback_filename = model_name + "_runtimeinfo.csv"
    train_dataset = tf.data.Dataset.from_tensor_slices((X_train, Y_train)).shuffle(10).batch(32)
    callback = EnhancedLoggingCallback(train_dataset, callback_filename)
    callback.verbose = True
    history = model.fit(train_dataset, epochs=3, verbose=1, validation_data=(X_test, Y_test), callbacks=[callback])
    return history, model, X_test, Y_test`,
    "evaluation": `# Section: evaluation
from sklearn.metrics import mean_squared_error, mean_absolute_error
import numpy as np
import json
import csv

def evaluate_model(model, test_data, test_labels=None, history=None):
    """Evaluate the trained unsupervised autoencoder model using reconstruction metrics."""
    if hasattr(test_data, 'values'):
        test_data = test_data.values
    
    reconstructed_data = model.predict(test_data, verbose=0)
    
    mse = mean_squared_error(test_data, reconstructed_data)
    mae = mean_absolute_error(test_data, reconstructed_data)
    rmse = np.sqrt(mse)
    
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
            writer.writerow([])
        
        writer.writerow(['Evaluation Metrics'])
        writer.writerow(['Metric', 'Value'])
        for key, value in metrics.items():
            writer.writerow([key, value])
        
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
    
    return metrics`,
    "visualization": `# Section: visualization
import matplotlib.pyplot as plt

def visualize_results(history):
    """Visualize training results."""
    plt.figure(figsize=(10, 5))
    
    plt.subplot(1, 2, 1)
    plt.plot(history.history['mse'], label='Train MSE')
    if 'val_mse' in history.history:
        plt.plot(history.history['val_mse'], label='Val MSE')
    plt.title('Training & Validation MSE')
    plt.xlabel('Epoch')
    plt.ylabel('Mean Squared Error')
    plt.legend()
    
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
    plt.close()`,
};

// Editable Ranges
const editableRanges = {
    supervised: {
        "data-preparation": [
            { startLineNumber: 13, startColumn: 7, endLineNumber: 13, endColumn: 100 }, // X = df[...] (features selection editable)
            { startLineNumber: 16, startColumn: 6, endLineNumber: 16, endColumn: 100 }, // Y = df[...] (label selection editable)
            { startLineNumber: 18, startColumn: 1, endLineNumber: 21, endColumn: 100 }, // Preprocessing lines (expanded to include multiple lines)
            { startLineNumber: 22, startColumn: 49, endLineNumber: 22, endColumn: 53 }, // test_size in first split
            { startLineNumber: 22, startColumn: 68, endLineNumber: 22, endColumn: 71 }, // random_state in first split
            { startLineNumber: 23, startColumn: 47, endLineNumber: 23, endColumn: 51 }, // test_size in second split
            { startLineNumber: 23, startColumn: 66, endLineNumber: 23, endColumn: 69 }, // random_state in second split
        ],
        "model-definition": [
            { startLineNumber: 11, startColumn: 17, endLineNumber: 13, endColumn: 100 }, // Layers inside Sequential (excluding last layer)
        ],
        "training-configuration": [
            { startLineNumber: 7, startColumn: 14, endLineNumber: 7, endColumn: 100 }, // model.compile parameters
            { startLineNumber: 10, startColumn: 45, endLineNumber: 10, endColumn: 49 }, // test_size in split with labels
            { startLineNumber: 10, startColumn: 64, endLineNumber: 10, endColumn: 67 }, // random_state in split with labels
            { startLineNumber: 12, startColumn: 35, endLineNumber: 12, endColumn: 39 }, // test_size in split without labels
            { startLineNumber: 12, startColumn: 54, endLineNumber: 12, endColumn: 57 }, // random_state in split without labels
            { startLineNumber: 16, startColumn: 103, endLineNumber: 16, endColumn: 106 }, // shuffle size
            { startLineNumber: 16, startColumn: 114, endLineNumber: 16, endColumn: 117 }, // batch size
            { startLineNumber: 19, startColumn: 31, endLineNumber: 19, endColumn: 33 }, // epochs
            { startLineNumber: 19, startColumn: 44, endLineNumber: 19, endColumn: 46 }, // verbose
        ],
        "evaluation": [], // No editable sections
        "visualization": [
            { startLineNumber: 6, startColumn: 1, endLineNumber: 15, endColumn: 100 }, // Entire visualization block
        ],
    },
    
    unsupervised: {
        "data-preparation": [
            { startLineNumber: 12, startColumn: 7, endLineNumber: 12, endColumn: 100 }, // X = df[...]
            { startLineNumber: 16, startColumn: 1, endLineNumber: 18, endColumn: 100 }, // Preprocessing lines
            { startLineNumber: 20, startColumn: 35, endLineNumber: 20, endColumn: 39 }, // test_size in first split
            { startLineNumber: 20, startColumn: 54, endLineNumber: 20, endColumn: 57 }, // random_state in first split
            { startLineNumber: 21, startColumn: 33, endLineNumber: 21, endColumn: 37 }, // test_size in second split
            { startLineNumber: 21, startColumn: 52, endLineNumber: 21, endColumn: 55 }, // random_state in second split
        ],
        "model-definition": [
            { startLineNumber: 11, startColumn: 17, endLineNumber: 13, endColumn: 100 }, // Layers inside Sequential
        ],
        "training-configuration": [
            { startLineNumber: 8, startColumn: 20, endLineNumber: 8, endColumn: 100 }, // compile parameters (unsupervised)
            { startLineNumber: 10, startColumn: 20, endLineNumber: 10, endColumn: 100 }, // compile parameters (supervised fallback)
            { startLineNumber: 13, startColumn: 45, endLineNumber: 13, endColumn: 49 }, // test_size in split with labels
            { startLineNumber: 13, startColumn: 64, endLineNumber: 13, endColumn: 67 }, // random_state in split with labels
            { startLineNumber: 15, startColumn: 35, endLineNumber: 15, endColumn: 39 }, // test_size in split without labels
            { startLineNumber: 15, startColumn: 54, endLineNumber: 15, endColumn: 57 }, // random_state in split without labels
            { startLineNumber: 19, startColumn: 103, endLineNumber: 19, endColumn: 106 }, // shuffle size
            { startLineNumber: 19, startColumn: 114, endLineNumber: 19, endColumn: 117 }, // batch size
            { startLineNumber: 22, startColumn: 31, endLineNumber: 22, endColumn: 33 }, // epochs
            { startLineNumber: 22, startColumn: 44, endLineNumber: 22, endColumn: 46 }, // verbose
        ],
        "evaluation": [], // No editable sections
        "visualization": [
            { startLineNumber: 6, startColumn: 1, endLineNumber: 21, endColumn: 100 }, // Entire visualization block
        ],
    },
};

// Stage Component
const StageComponent = ({ section, mode, content, setContent }) => {
    const editorRef = useRef(null);
    const monacoRef = useRef(null);
    const lastValidContent = useRef(content || (mode === "supervised" ? supervisedTemplates[section] : unsupervisedTemplates[section]));
    const isReverting = useRef(false);

    const onMount = (editorInstance, monacoInstance) => {
        editorRef.current = editorInstance;
        monacoRef.current = monacoInstance;
        const ranges = editableRanges[mode][section];

        monacoInstance.languages.registerCompletionItemProvider("python", {
            triggerCharacters: ['"', "'", '/', 'f'],
            provideCompletionItems: () => ({
                suggestions: [
                    { label: "data.csv", kind: monacoInstance.languages.CompletionItemKind.File, insertText: '"data.csv"' },
                    { label: "input.csv", kind: monacoInstance.languages.CompletionItemKind.File, insertText: '"input.csv"' },
                ],
            }),
        });

        editorInstance.onDidChangeModelContent((event) => {
            if (isReverting.current) return;
            const currentValue = editorInstance.getValue();
            const changes = event.changes;

            const invalidChange = changes.some(change => !ranges.some(range => monacoInstance.Range.areIntersecting(change.range, range)));
            if (invalidChange) {
                isReverting.current = true;
                editorInstance.setValue(lastValidContent.current);
                isReverting.current = false;
                return;
            }
            lastValidContent.current = currentValue;
            setContent(currentValue);
        });
    };

    return (
        <div className="pt-10">
            <h1 className="text-center font-bold text-4xl pb-10">
                {section.split("-").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ")}
            </h1>
            <Editor
                height="400px"
                defaultLanguage="python"
                theme="vs-dark"
                value={content || (mode === "supervised" ? supervisedTemplates[section] : unsupervisedTemplates[section])}
                onMount={onMount}
                options={{ fontSize: 14, automaticLayout: true, quickSuggestions: true }}
            />
        </div>
    );
};

// Export everything needed
export { supervisedTemplates, unsupervisedTemplates, editableRanges, StageComponent };