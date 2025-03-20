import { Editor } from "@monaco-editor/react";
import { useState, useRef, useEffect } from "react";

import axios from "axios";
import { useParams } from "react-router-dom";

const evaluationTemplate = `# Template for Model Evaluation
def evaluate_model(model, test_data, test_labels):
    """
    Evaluate the trained model.
    Parameters:
        model: The trained ML model.
        test_data: Test dataset
        test_labels: Corresponding labels for test data.
    Returns:
        dict: Dictionary containing loss and accuracy.
    """
    loss, accuracy = model.evaluate(test_data, test_labels)
    return {'loss': loss, 'accuracy': accuracy}
`;

function Evaluation({ setContent, content }) {
    const [editor, setEditor] = useState(null);
    const [monaco, setMonaco] = useState(null);
    const isProcessing = useRef(false);
    const lastValidContent = useRef(content || evaluationTemplate);

    useEffect(() => {
            if (editor) {
                setContent(editor.getValue());
            }
        }, [editor, setContent]);

    const onMount = (editorInstance, monacoInstance) => {
        setEditor(editorInstance);
        setMonaco(monacoInstance);

        // Editable range for the docstring content (excluding the opening/closing """ lines)
        const editableRange = {
            startLineNumber: 4, // After opening """
            endLineNumber: 10   // Before closing """
        };

        // Highlight the editable area
        editorInstance.deltaDecorations([], [
            {
                range: {
                    startLineNumber: 4,
                    startColumn: 1,
                    endLineNumber: 9,
                    endColumn: Infinity
                },
                options: {
                    isWholeLine: true,
                    className: 'editable-area',
                    stickiness: monacoInstance.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges
                }
            }
        ]);

        editorInstance.onDidChangeModelContent((event) => {
            if (isProcessing.current) return;

            const currentValue = editorInstance.getValue();
            const lines = currentValue.split("\n");

            // Check if changes are within the editable range
            const isValidChange = event.changes.every(change => {
                const { startLineNumber, endLineNumber } = change.range;
                return (
                    startLineNumber >= editableRange.startLineNumber &&
                    endLineNumber <= editableRange.endLineNumber
                );
            });

            if (!isValidChange) {
                // Revert if changes are outside the editable range
                isProcessing.current = true;
                editorInstance.setValue(lastValidContent.current);
                isProcessing.current = false;
                return;
            }

            // Validate docstring structure
            const docstringStart = lines[2]?.match(/^\s*"""/);
            let docstringEndIndex = -1;
            for (let i = 3; i < lines.length; i++) {
                if (lines[i].match(/^\s*"""/)) {
                    docstringEndIndex = i;
                    break;
                }
            }

            // Check if the docstring is still valid (has opening and closing """ and at least one line in between)
            if (docstringStart && docstringEndIndex > 2 && docstringEndIndex < lines.length - 2) {
                // Update last valid content and propagate changes
                lastValidContent.current = currentValue;
                setContent(currentValue);
            } else {
                // Revert if the docstring structure is broken
                isProcessing.current = true;
                editorInstance.setValue(lastValidContent.current);
                isProcessing.current = false;
            }
        });
    };

    return (
        <>
            <h1 className="text-center font-bold text-4xl pb-10">Evaluation</h1>
            <Editor
                height="400px"
                defaultLanguage="python"
                theme="vs-dark"
                value={content || evaluationTemplate}
                onMount={onMount}
                options={{
                    fontSize: 14,
                    automaticLayout: true,
                }}
            />
        </>
    );
}

export default Evaluation;