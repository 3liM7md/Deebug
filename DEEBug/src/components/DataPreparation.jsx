import { Editor } from "@monaco-editor/react";
import { useState, useEffect } from "react";
import Swal from "sweetalert2";

const dataPreparationTemplate = `# Data Preparation
import pandas as pd

def load_data(filepath):  # DO NOT CHANGE FUNCTION NAME
    """Load data from CSV file."""
    df = pd.read_csv(filepath)  # Modify filepath & processing logic
    return df
`;

// NEED TO SELECT THE TEXT THAT USER WILL ALTER; DOES NOT WORK IF USER JUST DELETES THE TEXT, AREA NEEDS TO HAVE SOME CONTENT ALWAYS
function DataPreparation({ setContent, content }) {
    const [editor, setEditor] = useState(null);
    const [monaco, setMonaco] = useState(null);

    useEffect(() => {
        if (editor) {
            setContent(editor.getValue());
        }
    }, [editor, setContent]);

    const onMount = (editorInstance, monacoInstance) => {
        setEditor(editorInstance);
        setMonaco(monacoInstance);

        const originalContent = editorInstance.getValue();

        // Two editable ranges:
        const editableRanges = [
            {
                // Line 4: 
                startLineNumber: 4,
                startColumn: 14,
                endLineNumber: 4,
                endColumn: 50, //should be 24 for (filepath), but then user cant type more than 10ish characters
            },
            {
                // Line 6:
                startLineNumber: 6,
                startColumn: 21,
                endLineNumber: 6,
                endColumn: 50, //should be 31 for (filepath), but then user cant type more than 10ish characters
            }
        ];

        // Restrict unwanted edits:
        editorInstance.onDidChangeModelContent((event) => {
            const currentValue = editorInstance.getValue();
            const lines = currentValue.split('\n');
            const originalLines = originalContent.split('\n');

            // Check if all changes occurred within either editable range
            let isValidChange = true;
            for (const change of event.changes) {
                const isInEditableRange = editableRanges.some(range => monacoInstance.Range.areIntersecting(change.range, range));
                if (!isInEditableRange) {
                    isValidChange = false;
                    break;
                }
            }

            if (isValidChange) {
                // Allow changes if they're within the template
                const filepathDefMatch = lines[3]?.match(/def load_data\((.*?)\):/);
                const filepathCsvMatch = lines[5]?.match(/df = pd\.read_csv\((.*?)\)/);
                if (filepathDefMatch && filepathCsvMatch) {
                    const newValue = originalLines.map((line, index) => {
                        if (index === 3) return lines[3]; // Update line 4
                        if (index === 5) return lines[5]; // Update line 6
                        return line;
                    }).join('\n');
                    setContent(newValue);
                } else {
                    // Reset if template is not followed (character pointer moves to very first line, bug/feature?)
                    editorInstance.setValue(originalContent);
                }
            } else {
                // Revert changes not following template
                editorInstance.setValue(originalContent);
            }
        });
    };

    return (
        <>
            <h1 className="text-center font-bold text-4xl pb-10">Data Preparation</h1>
            <Editor
                height="400px"
                defaultLanguage="python"
                theme="vs-dark"
                value={content || dataPreparationTemplate}
                onMount={onMount}
                options={{ 
                    fontSize: 14, 
                    automaticLayout: true,
                    acceptSuggestionOnEnter: "off"
                }}
            />
        </>
    );
}

export default DataPreparation;