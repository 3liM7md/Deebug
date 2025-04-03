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
        
        Feature_1 = 'Feature_1' # Alter this value
        Feature_2 = 'Feature_2' # Alter this value 

        # MANDATORY: User must define features (X)
        X = df[['Feature_1', 'Feature_2']]
        
        Label = 'Label' # Alter this value

        # MANDATORY: User must define Y (label)
        Y = df['Label'] if 'Label' in df.columns else None

        test_size_1 = 0.3 # Alter this value
        random_state_1 = 42 # Alter this value

        test_size_2 = 0.5 # Alter this value
        random_state_2 = 42 # Alter this value
        
        # USER CAN ADD PREPROCESSING HERE
        
        # Cannot change anything below this line
        X_train, X_temp, Y_train, Y_temp = train_test_split(X, Y, test_size=test_size_1, random_state=random_state_1)
        X_val, X_test, Y_val, Y_test = train_test_split(X_temp, Y_temp, test_size=test_size_2, random_state=random_state_2)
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

input_dim_val = 2
kernel_initializer_1 = 'uniform'
kernel_initializer_2 = 'uniform'
kernel_initializer_3 = 'uniform'
activation_val_1 = 'sigmoid'
activation_val_2 = 'sigmoid'
activation_val_3 = 'sigmoid'

def build_model(output_dir=None):
    """Define the DNN model."""
    model = Sequential([
        Dense(2, input_dim=input_dim_val, kernel_initializer=kernel_initializer_1, activation=activation_val_1),
        Dense(3, kernel_initializer=kernel_initializer_2, activation=activation_val_2),
        Dense(1, kernel_initializer=kernel_initializer_3, activation=activation_val_3),
        # ---
    ])
    
    # Cannot change anything below this
    summary_str = StringIO()
    original_stdout = sys.stdout
    sys.stdout = summary_str
    model.summary()
    sys.stdout = original_stdout
    with open(os.path.join(output_dir, 'model_summary_before_training.txt'), 'w') as f:
        f.write(summary_str.getvalue())
    
    return model`,
    "training-configuration": `# Section: training-configuration
from tensorflow.keras.optimizers import Adam
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')))
from CustomCallback import EnhancedLoggingCallback

compile_loss = 'binary_crossentropy'
compile_optimizer = Adam(learning_rate=0.001)
compile_metrics = 'accuracy'
split1_test_size = 0.2
split1_random_state = 42
split2_test_size = 0.2
split2_random_state = 42

def train_model(model, data, labels, model_name, output_dir=None):
    """Train the model with the given data."""
    model.compile(loss=compile_loss, optimizer=compile_optimizer, metrics=[compile_metrics])
    
    if labels is not None:
        X_train, X_test, Y_train, Y_test = train_test_split(data, labels, test_size=split1_test_size, random_state=split1_random_state)
    else:
        X_train, X_test = train_test_split(data, test_size=split2_test_size, random_state=split2_random_state)
        Y_train, Y_test = None, None
    
    callback_filename = os.path.join(output_dir, f"{model_name}_runtimeinfo.csv")
    train_dataset = tf.data.Dataset.from_tensor_slices((X_train, Y_train if Y_train is not None else X_train)).shuffle(10).batch(32)
    callback = EnhancedLoggingCallback(train_dataset, callback_filename)
    callback.verbose = True
    history = model.fit(train_dataset, epochs=3, verbose=1, validation_data=(X_test, Y_test) if Y_train is not None else None, callbacks=[callback])
    return history, model, X_test, Y_test`,
    "evaluation": `# Section: evaluation
from sklearn.metrics import confusion_matrix, precision_recall_fscore_support, roc_auc_score, accuracy_score
import json
import csv

def evaluate_model(model, test_data, test_labels, history=None, output_dir=None):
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
    
        metrics_csv_filename = os.path.join(output_dir, "test_model_results.csv")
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

plot1_history = 'accuracy'
plot1_label = 'Train Accuracy'
plot2_history = 'val_accuracy'
plot2_label = 'Val Accuracy'
plot3_history = 'loss'
plot3_label = 'Train Loss'
plot4_history = 'val_loss'
plot4_label = 'Val Loss'

def visualize_results(history, output_dir=None):
    """Visualize training results."""
    plt.figure()
    plt.plot(history.history[plot1_history], label=plot1_label)
    if 'val_accuracy' in history.history:
        plt.plot(history.history[plot2_history], label=plot2_label)
    plt.plot(history.history[plot3_history], label=plot3_label)
    if 'val_loss' in history.history:
        plt.plot(history.history[plot4_history], label=plot4_label)
    
    plt.title('Training & Validation Accuracy/Loss')
    plt.xlabel('Epoch')
    plt.ylabel('Value')
    plt.legend()
    plt.savefig(os.path.join(output_dir, 'training_plot.png'))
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

        Feature_1 = 'Feature_1'
        Feature_2 = 'Feature_2'
        
        # MANDATORY: User must define features (X)
        X = df[[Feature_1, Feature_2]]
        
        # NO LABEL REQUIRED FOR UNSUPERVISED LEARNING
        Y = None
        
        # USER CAN ADD PREPROCESSING HERE
        
        # Cannot change anything below this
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

def build_model(output_dir=None):
    """Define the DNN model."""
    model = Sequential([
        Dense(4, input_dim=2, kernel_initializer='uniform', activation='relu'),
        Dense(3, kernel_initializer='uniform', activation='relu'),
        Dense(2, kernel_initializer='uniform', activation='sigmoid'),
        # Add new layers

        # FIXED LINES BELOW (User cannot change)
    ])
    
    summary_str = StringIO()
    original_stdout = sys.stdout
    sys.stdout = summary_str
    model.summary()
    sys.stdout = original_stdout
    with open(os.path.join(output_dir, 'model_summary_before_training.txt'), 'w') as f:
        f.write(summary_str.getvalue())
    
    return model`,
    "training-configuration": `# Section: training-configuration
from tensorflow.keras.optimizers import Adam
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')))
from CustomCallback import EnhancedLoggingCallback

def train_model(model, data, labels, model_name, output_dir=None):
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
    
    callback_filename = os.path.join(output_dir, f"{model_name}_runtimeinfo.csv")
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

def evaluate_model(model, test_data, test_labels=None, history=None, output_dir=None):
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
    
    metrics_csv_filename = os.path.join(output_dir, "test_model_results.csv")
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

def visualize_results(history, output_dir=None):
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
    plt.savefig(os.path.join(output_dir, 'training_plot.png'))
    plt.close()`,
};

// Dynamically find line number
const findLineNumber = (content, searchString) => {
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes(searchString)) {
            return i + 1; // Line numbers are 1-based
        }
    }
    return -1; // If the line is not found
};

let getEditableRanges = (content) => {
    let supDataPrepRestriction = findLineNumber(content || supervisedTemplates["data-preparation"], "# Cannot change anything below this line");
    let supModelDefRestriction = findLineNumber(content || supervisedTemplates["model-definition"], "# Cannot change anything below this");
    let unsupDataPrepRestriction = findLineNumber(content || unsupervisedTemplates["data-preparation"], "# Cannot change anything below this");
    let unsupModelDefRestriction = findLineNumber(content || unsupervisedTemplates["model-definition"], "# FIXED LINES BELOW (User cannot change)")
    return {
        // Editable Ranges
        supervised: {
            "data-preparation": [
                // import ------- cant add more than 1 dont know how to implement that
                { startLine: 6, startCol: 1, endLine: 6, endCol: 100 },
                // X feature selection (line 10 in Python code)
                { startLine: 12, startCol: 20, endLine: 12, endCol: 100 },
                { startLine: 13, startCol: 20, endLine: 13, endCol: 100 },
                { startLine: 18, startCol: 17, endLine: 18, endCol: 100 },
                // lines to add preprocessing
                { startLine: 30, startCol: 1, endLine: supDataPrepRestriction, endCol: 100 },
                // train_test_split and random_state params
                { startLine: 23, startCol: 22, endLine: 23, endCol: 99 }, // test_size_1
                { startLine: 24, startCol: 25, endLine: 24, endCol: 99 }, // random_state_1
                { startLine: 26, startCol: 22, endLine: 26, endCol: 99 }, // test_size_2        
                { startLine: 27, startCol: 25, endLine: 27, endCol: 99 }, // random_state_2
            ],
            "model-definition": [
                // import ------- cant add more than 1 dont know how to implement that
                { startLine: 8, startCol: 1, endLine: 8, endCol: 100 },
                { startLine: 9, startCol: 17, endLine: 9, endCol: 100 },
                { startLine: 10, startCol: 25, endLine: 10, endCol: 100 },
                { startLine: 11, startCol: 25, endLine: 11, endCol: 100 },
                { startLine: 12, startCol: 25, endLine: 12, endCol: 100 },
                { startLine: 13, startCol: 20, endLine: 13, endCol: 100 },
                { startLine: 14, startCol: 20, endLine: 14, endCol: 100 },
                { startLine: 15, startCol: 20, endLine: 15, endCol: 100 },
                // All layers (full layer definitions)
                { startLine: 20, startCol: 1, endLine: supModelDefRestriction, endCol: 100 },   // First 2 layers
            ],
            "training-configuration": [
                // import ------- cant add more than 1 dont know how to implement that
                { startLine: 4, startCol: 1, endLine: 4, endCol: 100 },
                // Compile parameters
                { startLine: 5, startCol: 17, endLine: 5, endCol: 100 },
                { startLine: 6, startCol: 21, endLine: 6, endCol: 100 },
                { startLine: 7, startCol: 19, endLine: 7, endCol: 100 },
                // Other params
                { startLine: 8, startCol: 19, endLine: 8, endCol: 100 },
                { startLine: 9, startCol: 23, endLine: 9, endCol: 100 },
                { startLine: 10, startCol: 20, endLine: 10, endCol: 100 },
                { startLine: 11, startCol: 20, endLine: 11, endCol: 100 },
                { startLine: 12, startCol: 23, endLine: 12, endCol: 100 },
            ],
            "evaluation": [
                // import ------- cant add more than 1 dont know how to implement that
                { startLine: 5, endLine: 5 },
            ],
            "visualization": [
                // import ------- cant add more than 1 dont know how to implement that
                { startLine: 3, startCol: 1, endLine: 3, endCol: 100 },
                // Plot styling
                { startLine: 4, startCol: 17, endLine: 4, endCol: 100 },
                { startLine: 5, startCol: 14, endLine: 5, endCol: 100 },
                { startLine: 6, startCol: 17, endLine: 6, endCol: 100 },
                { startLine: 7, startCol: 14, endLine: 7, endCol: 100 },
                { startLine: 8, startCol: 17, endLine: 8, endCol: 100 },
                { startLine: 9, startCol: 14, endLine: 9, endCol: 100 },
                { startLine: 10, startCol: 17, endLine: 10, endCol: 100 },
                { startLine: 11, startCol: 14, endLine: 11, endCol: 100 },
            ]
        },

        unsupervised: {
            "data-preparation": [
                // import ------- cant add more than 1 dont know how to implement that
                { startLine: 6, startCol: 1, endLine: 6, endCol: 100 },
                { startLine: 12, startCol: 20, endLine: 12, endCol: 100 },
                { startLine: 13, startCol: 20, endLine: 13, endCol: 100 },
                { startLine: 22, startCol: 1, endLine: unsupDataPrepRestriction, endCol: 100 },
            ],
            "model-definition": [
                { startLine: 8, startCol: 1, endCol: 100, endLine: 8 }, // import
                { startLine: 16, startCol: 1, endCol: 100, endLine: unsupModelDefRestriction }, // 
            ],
            "training-configuration": [
                { startLine: 4, startCol: 1, endLine: 4, endCol: 100 }, // import
                // UNSURE WHAT ELSE USER IS SUPPOSED TO BE ABLE TO CHANGE
            ],
            "evaluation": [
                { startLine: 6, startCol: 1, endLine: 6, endCol: 100 }, // import
                // UNSURE WHAT ELSE USER IS SUPPOSED TO BE ABLE TO CHANGE
            ],
            "visualization": [
                { startLine: 3, startCol: 1, endLine: 3, endCol: 100 }, // import
                // UNSURE WHAT ELSE USER IS SUPPOSED TO BE ABLE TO CHANGE
            ]
        }
    };
}


// Stage Component
const StageComponent = ({ section, mode, content, setContent }) => {
    const editorRef = useRef(null);
    const monacoRef = useRef(null);
    const lastValidContent = useRef(content || (mode === "supervised" ? supervisedTemplates[section] : unsupervisedTemplates[section]));
    const isReverting = useRef(false);

    const onMount = (editorInstance, monacoInstance) => {
        editorRef.current = editorInstance;
        monacoRef.current = monacoInstance;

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

            // Dynamically calculate editable ranges based on the current content
            const editableRanges = getEditableRanges(currentValue);

            if (!editableRanges[mode][section]) return;

            const ranges = editableRanges[mode][section].map(range =>
                new monacoInstance.Range(range.startLine, range.startCol, range.endLine, range.endCol)
            );

            // Check if any change is outside editable ranges
            const invalidChange = changes.some(change => {
                const changeRange = new monacoInstance.Range(
                    change.range.startLineNumber,
                    change.range.startColumn + 1,
                    change.range.endLineNumber,
                    change.range.endColumn
                );

                return !ranges.some(editableRange =>
                    monacoInstance.Range.areIntersecting(changeRange, editableRange)
                );
            });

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
export { supervisedTemplates, unsupervisedTemplates, getEditableRanges, StageComponent };