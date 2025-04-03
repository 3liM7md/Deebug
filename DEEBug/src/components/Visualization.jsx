import { Editor } from "@monaco-editor/react";
import { useState, useRef, useEffect } from "react";

import axios from "axios";
import { useParams } from "react-router-dom";

const visualizationTemplate = `# Template for Model Visualization
import matplotlib.pyplot as plt

def visualize_results(history):
    """
    Visualize training results.
    Parameters:
        history: Training history object.
    """
    plt.plot(history.history['accuracy'], label='accuracy')
    plt.plot(history.history['loss'], label='loss')
    plt.legend()
    plt.show()
`;

// NEED TO SELECT THE TEXT THAT USER WILL ALTER; DOES NOT WORK IF USER JUST DELETES THE TEXT, AREA NEEDS TO HAVE SOME CONTENT ALWAYS
function Visualization({ setContent, content }) {
    const [editor, setEditor] = useState(null);
    const [monaco, setMonaco] = useState(null);
    const lastValidContent = useRef(visualizationTemplate || content);

    useEffect(() => {
                    if (editor) {
                        setContent(editor.getValue());
                    }
                }, [editor, setContent]);
    

    const onMount = (editorInstance, monacoInstance) => {
        setEditor(editorInstance);
        setMonaco(monacoInstance);

        const originalContent = content || visualizationTemplate;

        // Define editable range following template
        const editableRanges = [
            {
                // line 10
                startLineNumber: 10,
                startColumn: 30,
                endLineNumber: 10,
                endColumn: 70
            },
            {
                // line 11
                startLineNumber: 11,
                startColumn: 30,
                endLineNumber: 11,
                endColumn: 70
            }
        ];
        monacoInstance.languages.registerCompletionItemProvider('python', {
            triggerCharacters: ["'", '"', "-", "r", "g", "b", "o", "p"],
            provideCompletionItems: (model, position) => {
                const lineContent = model.getLineContent(position.lineNumber);

                // Context-aware suggestions
                const isLabelEditing =
                    lineContent.includes("label=") &&
                    position.lineNumber >= 10 &&
                    position.lineNumber <= 11;

                if (isLabelEditing) {
                    suggestions = [
                        { label: "'accuracy'", kind: monacoInstance.languages.CompletionItemKind.Text, insertText: "'accuracy'", documentation: "Accuracy metric" },
                        { label: "'loss'", kind: monacoInstance.languages.CompletionItemKind.Text, insertText: "'loss'", documentation: "Loss metric" },
                    ];
                }
                return {
                    suggestions: suggestions.map((suggestion) => ({
                        ...suggestion,
                        range: new monacoInstance.Range(
                            position.lineNumber,
                            position.column - 1,
                            position.lineNumber,
                            position.column
                        )
                    }))
                };
            }
        });

        editorInstance.onDidChangeModelContent((event) => {
            const currentValue = editorInstance.getValue();
            const lines = currentValue.split("\n");

            // Check if all changes follow the template
            let isValidChange = true;
            for (const change of event.changes) {
                const isInEditableRange = editableRanges.some(range =>
                    monacoInstance.Range.areIntersecting(change.range, range)
                );
                if (!isInEditableRange) {
                    isValidChange = false;
                    break;
                }
            }

            if (isValidChange) {
                // Validate that the template stays intact
                const accuracyLineMatch = lines[9]?.match(/plt\.plot\(history\.history\['([^']*)'\], label='([^']*)'\)/);
                const lossLineMatch = lines[10]?.match(/plt\.plot\(history\.history\['([^']*)'\], label='([^']*)'\)/);
                if (accuracyLineMatch && lossLineMatch) {
                    lastValidContent.current = currentValue;
                    setContent(currentValue);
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
            <h1 className="text-center font-bold text-4xl pb-10">Visualization</h1>
            <Editor
                height="400px"
                defaultLanguage="python"
                theme="vs-dark"
                value={content || visualizationTemplate}
                onMount={onMount}
                options={{
                    fontSize: 14,
                    automaticLayout: true,
                }}
            />
        </>
    );
}

export default Visualization;