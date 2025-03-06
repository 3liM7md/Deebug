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
    const isProcessing = useRef(false); // Prevent infinite loops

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

        editorInstance.onDidChangeModelContent((event) => {
            if (isProcessing.current) {
                return;
            }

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
                const denseLayer1Match = lines[11]?.match(/Dense\(.+?\)/);
                const denseLayer2Match = lines[12]?.match(/Dense\(.+?\)/);
                if (denseLayer1Match && denseLayer2Match) {
                    const newValue = originalLines.map((line, index) => {
                        if (index === 11 || index === 12) return lines[index];
                        return line;
                    }).join('\n');
                    setContent(newValue);
                } else {
                    isProcessing.current = true;
                    editorInstance.setValue(originalContent);
                    isProcessing.current = false;
                }
            } else {
                isProcessing.current = true;
                editorInstance.setValue(originalContent);
                isProcessing.current = false;
            }
        });
    };

    return (
        <>
            <h1 className="text-center font-bold text-4xl pb-10">Model Definition</h1>
            <p className="">Model Selector</p>
            <select className="bg-purple-300 rounded-xl">
                <option>Select A Model</option>
                <option>a.csv</option>
                <option>b.csv</option>
            </select>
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