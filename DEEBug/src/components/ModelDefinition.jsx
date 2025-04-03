import { Editor } from "@monaco-editor/react";
import { useState, useRef, useEffect } from "react";

import axios from "axios";
import { useParams } from "react-router-dom";

const modelDefinitionTemplate = `# Template for Model Definition
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense

def build_model():
    \"\"\"
    Define the machine learning model.
    Returns:
        model: A compiled Keras model.
    \"\"\"
    model = Sequential([
        Dense(64, activation='relu', input_shape=(10,)),
        Dense(1, activation='sigmoid')
    ])
    return model
`;

function ModelDefinition({ setContent, content }) {
    const [editor, setEditor] = useState(null);
    const [monaco, setMonaco] = useState(null);
    const lastValidContent = useRef(content || modelDefinitionTemplate);

    useEffect(() => {
        if (editor) {
            setContent(editor.getValue());
        }
    }, [editor, setContent]);

    const onMount = (editorInstance, monacoInstance) => {
        setEditor(editorInstance);
        setMonaco(monacoInstance);

        const originalContent = content || modelDefinitionTemplate;

        // Define editable ranges for the Dense layers
        const editableRanges = [
            {
                // Line 12:
                startLineNumber: 12,
                startColumn: 0,
                endLineNumber: 12,
                endColumn: 60
            },
            {
                // Line 13:
                startLineNumber: 13,
                startColumn: 0,
                endLineNumber: 13,
                endColumn: 60
            }
        ];

        // Highlight the editable areas
        editorInstance.deltaDecorations([], editableRanges.map(range => ({
            range,
            options: {
                isWholeLine: false,
                className: 'editable-area',
                stickiness: monacoInstance.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges
            }
        })));
        monacoInstance.languages.registerCompletionItemProvider('python', {
            triggerCharacters: ['D', 'C', 'M', 'F', 'L', 'B', '(', ',', "'"],
            provideCompletionItems: (model, position) => {
                const lineContent = model.getLineContent(position.lineNumber);

                const isLayerEditing = 
                    position.lineNumber === 12 || 
                    position.lineNumber === 13;

                const isActivationEditing = lineContent.includes('activation=');
                // const isUnitsEditing = lineContent.includes('Dense(');

                let suggestions = [];

                //  Layer type suggestions
                if (isLayerEditing) {
                    suggestions = [
                        { label: 'Dense', insertText: 'Dense(${1:64}, activation=\'${2:relu}\', input_shape=(${3:10},))', kind: monacoInstance.languages.CompletionItemKind.Function, documentation: 'Fully connected layer' },
                        { label: 'Conv2D', insertText: 'Conv2D(${1:32}, kernel_size=(${2:3}, ${3:3}), activation=\'${4:relu}\', input_shape=(${5:28}, ${6:28}, ${7:1}))', kind: monacoInstance.languages.CompletionItemKind.Function, documentation: 'Convolutional layer' },
                        { label: 'MaxPooling2D', insertText: 'MaxPooling2D(pool_size=(${1:2}, ${2:2}))', kind: monacoInstance.languages.CompletionItemKind.Function, documentation: 'Max pooling layer' },
                        { label: 'Flatten', insertText: 'Flatten()', kind: monacoInstance.languages.CompletionItemKind.Function, documentation: 'Flattens input' },
                        { label: 'Dropout', insertText: 'Dropout(${1:0.5})', kind: monacoInstance.languages.CompletionItemKind.Function, documentation: 'Applies dropout' }
                    ];
                }

                // Activation function suggestions
                if (isActivationEditing) {
                    suggestions = [
                        { label: "'relu'", insertText: "'relu'", kind: monacoInstance.languages.CompletionItemKind.Constant },
                        { label: "'sigmoid'", insertText: "'sigmoid'", kind: monacoInstance.languages.CompletionItemKind.Constant },
                        { label: "'softmax'", insertText: "'softmax'", kind: monacoInstance.languages.CompletionItemKind.Constant },
                        { label: "'tanh'", insertText: "'tanh'", kind: monacoInstance.languages.CompletionItemKind.Constant }
                    ];
                }
                return { suggestions };
            }
        });

        editorInstance.onDidChangeModelContent((event) => {
            const currentValue = editorInstance.getValue();
            const lines = currentValue.split("\n");
            const originalLines = originalContent.split("\n");

            // Check if all changes follow template
            let isValidChange = true;
            for (const change of event.changes) {
                const isInEditableRange = editableRanges.some(range =>
                    monacoInstance.Range.areIntersectingOrTouching(change.range, range)
                );
                if (!isInEditableRange) {
                    isValidChange = false;
                    break;
                }
            }

            if (isValidChange) {
                // Validate template
                const denseLayer1Match = lines[11]?.match(/Dense\(.*?\)/);
                const denseLayer2Match = lines[12]?.match(/Dense\(.*?\)/);
                if (denseLayer1Match && denseLayer2Match) {
                    const newValue = originalLines.map((line, index) => {
                        if (index === 11 || index === 12) return lines[index];
                        return line;
                    }).join('\n');
                    lastValidContent.current = newValue;
                    setContent(newValue);
                } else {
                    editorInstance.setValue(lastValidContent.current);
                }
            } else {
                editorInstance.setValue(lastValidContent.current);
            }
        });
    };

    return (
        <>
            <h1 className="text-center font-bold text-4xl pb-10">Model Definition</h1>
            <div className="bg-purple-100 p-4 rounded-lg shadow-md w-64">
                <p className="text-purple-800 font-semibold mb-2">Model Selector</p>

                <select className="bg-purple-500 text-white font-medium rounded-md w-full p-2 focus:outline-none focus:ring-2 focus:ring-purple-700">
                    <option value="" disabled selected>-- Select a Model --</option>
                    <option value="a.csv">a.csv</option>
                    <option value="b.csv">b.csv</option>
                </select>
            </div>

            <Editor
                height="400px"
                defaultLanguage="python"
                theme="vs-dark"
                value={content || modelDefinitionTemplate}
                onMount={onMount}
                options={{
                    fontSize: 14,
                    automaticLayout: true
                }}
            />
        </>
    );
}

export default ModelDefinition;