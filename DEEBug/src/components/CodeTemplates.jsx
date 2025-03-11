// CodeTemplates.js
import React, { useRef, useEffect } from "react";
import { Editor } from "@monaco-editor/react";

// Supervised Templates
const supervisedTemplates = {
    "data-preparation": `# Section: data-preparation
import pandas as pd

def load_data(filepath):
    df = pd.read_csv(filepath)
    return df`,
    "model-definition": `# Section: model-definition
from sklearn.linear_model import LogisticRegression

def define_model():
    model = LogisticRegression()
    return model`,
    "training-configuration": `# Section: training-configuration
def train_model(model, X, y):
    model.fit(X, y)
    return model`,
    "evaluation": `# Section: evaluation
from sklearn.metrics import accuracy_score

def evaluate_model(model, X_test, y_test):
    predictions = model.predict(X_test)
    return accuracy_score(y_test, predictions)`,
    "visualization": `# Section: visualization
import matplotlib.pyplot as plt

def plot_results(predictions, y_test):
    plt.scatter(range(len(y_test)), y_test, label='Actual')
    plt.scatter(range(len(predictions)), predictions, label='Predicted')
    plt.legend()
    plt.show()`,
};

// Unsupervised Templates
const unsupervisedTemplates = {
    "data-preparation": `# Section: data-preparation
import pandas as pd

def load_data(filepath):
    df = pd.read_csv(filepath)
    df = df.dropna()
    return df`,
    "model-definition": `# Section: model-definition
from sklearn.cluster import KMeans

def define_model():
    model = KMeans(n_clusters=3)
    return model`,
    "training-configuration": `# Section: training-configuration
def train_model(model, X):
    model.fit(X)
    return model`,
    "evaluation": `# Section: evaluation
def evaluate_model(model, X):
    labels = model.predict(X)
    return labels`,
    "visualization": `# Section: visualization
import matplotlib.pyplot as plt

def plot_results(X, labels):
    plt.scatter(X[:, 0], X[:, 1], c=labels)
    plt.show()`,
};

// Editable Ranges
const editableRanges = {
    supervised: {
        "data-preparation": [{ startLineNumber: 5, startColumn: 9, endLineNumber: 5, endColumn: 50 }],
        "model-definition": [{ startLineNumber: 5, startColumn: 11, endLineNumber: 5, endColumn: 50 }],
        "training-configuration": [{ startLineNumber: 4, startColumn: 11, endLineNumber: 4, endColumn: 50 }],
        "evaluation": [{ startLineNumber: 6, startColumn: 12, endLineNumber: 6, endColumn: 50 }],
        "visualization": [
            { startLineNumber: 5, startColumn: 10, endLineNumber: 5, endColumn: 50 },
            { startLineNumber: 6, startColumn: 10, endLineNumber: 6, endColumn: 50 },
        ],
    },
    unsupervised: {
        "data-preparation": [
            { startLineNumber: 5, startColumn: 9, endLineNumber: 5, endColumn: 50 },
            { startLineNumber: 6, startColumn: 9, endLineNumber: 6, endColumn: 50 },
        ],
        "model-definition": [{ startLineNumber: 5, startColumn: 11, endLineNumber: 5, endColumn: 50 }],
        "training-configuration": [{ startLineNumber: 4, startColumn: 11, endLineNumber: 4, endColumn: 50 }],
        "evaluation": [{ startLineNumber: 5, startColumn: 12, endLineNumber: 5, endColumn: 50 }],
        "visualization": [
            { startLineNumber: 5, startColumn: 10, endLineNumber: 5, endColumn: 50 },
            { startLineNumber: 6, startColumn: 10, endLineNumber: 6, endColumn: 50 },
        ],
    },
};

// Stage Components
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