import { Editor } from "@monaco-editor/react";
import { useState, useRef,  useEffect } from "react"; // Added useRef
import axios from "axios";
import { useParams } from "react-router-dom"; //  Get codebaseId from URL

const dataPreparationTemplate = `# Data Preparation
import pandas as pd

def load_data(filepath):  # DO NOT CHANGE FUNCTION NAME
    """Load data from CSV file."""
    df = pd.read_csv(filepath)  # Modify filepath & processing logic
    return df
`;

function DataPreparation({ setContent, content }) {
    const [editor, setEditor] = useState(null);
    const [monaco, setMonaco] = useState(null);
    const [filepaths, setFilepaths] = useState([]);
    const lastValidContent = useRef(content || dataPreparationTemplate); // Store last valid content

    const onMount = (editorInstance, monacoInstance) => {
        setEditor(editorInstance);
        setMonaco(monacoInstance);

        const originalContent = content || dataPreparationTemplate;

        // Editable ranges for filepath
        const editableRanges = [
            {
                startLineNumber: 4,
                startColumn: 14,
                endLineNumber: 4,
                endColumn: 50,
            },
            {
                startLineNumber: 6,
                startColumn: 21,
                endLineNumber: 6,
                endColumn: 60,
            }
        ];

        // Static autocompletion suggestions for filepath
        monacoInstance.languages.registerCompletionItemProvider('python', {
            triggerCharacters: ['"', "'"], // Trigger on quote entry
            provideCompletionItems: (model, position) => {
                const suggestions = [
                    { label: '"data.csv"', insertText: '"data.csv"', kind: monacoInstance.languages.CompletionItemKind.Text },
                    { label: '"input.csv"', insertText: '"input.csv"', kind: monacoInstance.languages.CompletionItemKind.Text },
                    { label: '"train.csv"', insertText: '"train.csv"', kind: monacoInstance.languages.CompletionItemKind.Text },
                    { label: '"test.csv"', insertText: '"test.csv"', kind: monacoInstance.languages.CompletionItemKind.Text },
                    { label: 'filepath', insertText: 'filepath', kind: monacoInstance.languages.CompletionItemKind.Variable }
                ];

                return {
                    suggestions: suggestions.map(suggestion => ({
                        ...suggestion,
                        range: {
                            startLineNumber: position.lineNumber,
                            endLineNumber: position.lineNumber,
                            startColumn: position.column - 1,
                            endColumn: position.column
                        }
                    }))
                };
            }
        });

        // Restrict edits and ensure content
        editorInstance.onDidChangeModelContent((event) => {
            const currentValue = editorInstance.getValue();
            const lines = currentValue.split('\n');
            const originalLines = originalContent.split('\n');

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
                const filepathDefMatch = lines[3]?.match(/def load_data\((.*?)\):/);
                const filepathCsvMatch = lines[5]?.match(/df = pd\.read_csv\((.*?)\)/);
                if (filepathDefMatch && filepathCsvMatch) {
                    const newValue = originalLines.map((line, index) => {
                        if (index === 3) return lines[3]; // update line 4
                        if (index === 5) return lines[5]; // update line 6
                        return line;
                    }).join('\n');
                    lastValidContent.current = newValue; // Store the valid content
                    setContent(newValue);
                } else {
                    editorInstance.setValue(lastValidContent.current); // Revert to last valid content
                }
            } else {
                editorInstance.setValue(lastValidContent.current); // Revert to last valid content instead of original
            }
        });
    };

    const fetchFilepaths = async () => {


        try {

            const response = await axios.get("/api/get_filepaths");

            console.log(response)

            setFilepaths(response.data)
        } catch(error) {

        }
    }

    useEffect(() => {
        fetchFilepaths()
    }, [])

    return (
        <>
            <h1 className="text-center font-bold text-4xl pb-10">Data Preparation</h1>
            <div className="bg-purple-100 p-4 rounded-lg shadow-md w-64">
                <p className="text-purple-800 font-semibold mb-2">File Path Selector</p>

                <select className="bg-purple-500 text-white font-medium rounded-md w-full p-2 focus:outline-none focus:ring-2 focus:ring-purple-700">
                    <option value="" disabled selected>-- Select a Filepath --</option>
                    {filepaths.map((filepath, index) => {
                        return (
                            <option value={filepath}>{filepath}</option>
                        )
                    })}
                </select>
            </div>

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