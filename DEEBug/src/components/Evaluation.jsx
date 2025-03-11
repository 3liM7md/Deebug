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

// Cannot edit multiple lines at once, cant delete lines, unsure which part should be editable
function Evaluation({ setContent, content }) {
    const [editor, setEditor] = useState(null);
    const [monaco, setMonaco] = useState(null);
    const isProcessing = useRef(false); // Prevent infinite loops
    const lastValidContent = useRef(content || evaluationTemplate);

    useEffect(() => {
            if (editor) {
                setContent(editor.getValue());
            }
        }, [editor, setContent]);

    const onMount = (editorInstance, monacoInstance) => {
        setEditor(editorInstance);
        setMonaco(monacoInstance);

        const originalContent = editorInstance.getValue();

        // Editable range for the docstring (lines 3-9)
        const editableRange = {
            startLineNumber: 3,
            endLineNumber: 10
        };

        // Optional: Highlight the editable area
        editorInstance.deltaDecorations([], [
            {
                range: {
                    startLineNumber: 3,
                    startColumn: 1,
                    endLineNumber: 10,
                    endColumn: 8
                },
                options: {
                    isWholeLine: true,
                    className: 'editable-area',
                    stickiness: monacoInstance.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges
                }
            }
        ]);

        editorInstance.onDidChangeModelContent((event) => {
            if (isProcessing.current) {
                return;
            }

            const currentValue = editorInstance.getValue();
            const lines = currentValue.split("\n");
            const originalLines = lastValidContent.current.split("\n");

            // Check if all changes are within the editable range
            let isValidChange = true;
            for (const change of event.changes) {
                const { startLineNumber, endLineNumber } = change.range;
                if (
                    startLineNumber < editableRange.startLineNumber ||
                    endLineNumber > editableRange.endLineNumber
                ) {
                    isValidChange = false;
                    break;
                }
            }

            if (isValidChange) {
                // Validate template structure
                const docstringStart = lines[2]?.match(/^\s*"""/);
                let docstringEndIndex = -1;
                for (let i = 3; i < lines.length; i++) {
                    if (lines[i].match(/^\s*"""/)) {
                        docstringEndIndex = i;
                        break;
                    }
                }

                if (docstringStart && docstringEndIndex >= 8) {
                    const newValue = originalLines.map((line, index) => {
                        if (index >= 2 && index <= docstringEndIndex) {
                            return lines[index];
                        }
                        return line;
                    }).join('\n');
                    lastValidContent.current = newValue;
                    setContent(newValue);
                } else {
                    // Revert if template structure is broken
                    isProcessing.current = true;
                    editorInstance.setValue(lastValidContent.current);
                    isProcessing.current = false;
                }
            } else {
                // Revert changes made outsided of template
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