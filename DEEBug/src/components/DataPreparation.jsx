import { Editor } from "@monaco-editor/react";
<<<<<<< HEAD
import { useState, useRef, useEffect } from "react";
import Swal from "sweetalert2";
=======
import { useState, useRef,  useEffect } from "react"; // Added useRef
import axios from "axios";
import { useParams } from "react-router-dom"; //  Get codebaseId from URL
>>>>>>> d216b2d0d09137086abf0a5f55a4957596f2d6c3

const dataPreparationTemplate = `# Data Preparation
import pandas as pd

def load_data(filepath):  # DO NOT CHANGE FUNCTION NAME
    """Load data from CSV file."""
    df = pd.read_csv(filepath)  # Modify filepath & processing logic
    return df
`;

function DataPreparation({ setContent, content }) {
    const editorRef = useRef(null);
    const monacoRef = useRef(null);
    const lastValidContent = useRef(content || dataPreparationTemplate);
    const isReverting = useRef(false);

    const onMount = (editorInstance, monacoInstance) => {
        editorRef.current = editorInstance;
        monacoRef.current = monacoInstance;

        // Editable ranges configuration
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

        // Autocompletion provider
        monacoInstance.languages.registerCompletionItemProvider('python', {
            triggerCharacters: ['"', "'", '/', 'f'],
            provideCompletionItems: (model, position) => {
                const word = model.getWordUntilPosition(position);
                const range = {
                    startLineNumber: position.lineNumber,
                    endLineNumber: position.lineNumber,
                    startColumn: word.startColumn,
                    endColumn: word.endColumn
                };

                return {
                    suggestions: [
                        { 
                            label: 'data.csv',
                            kind: monacoInstance.languages.CompletionItemKind.File,
                            insertText: '"data.csv"',
                            range: range
                        },
                        { 
                            label: 'input.csv',
                            kind: monacoInstance.languages.CompletionItemKind.File,
                            insertText: '"input.csv"',
                            range: range
                        },
                        { 
                            label: 'filepath',
                            kind: monacoInstance.languages.CompletionItemKind.Variable,
                            insertText: 'filepath',
                            range: range
                        }
                    ]
                };
            }
        });

        // Handle content changes with recursion protection
        editorInstance.onDidChangeModelContent((event) => {
            if (isReverting.current) return;

            const currentValue = editorInstance.getValue();
            const originalLines = lastValidContent.current.split('\n');
            const changes = event.changes;
            
            // Check if any change is outside editable ranges
            const invalidChange = changes.some(change => {
                return !editableRanges.some(range => 
                    monacoInstance.Range.areIntersecting(change.range, range)
                );
            });

            if (invalidChange) {
                isReverting.current = true;
                editorInstance.pushUndoStop();
                
                // Revert all invalid changes
                const edits = changes.map(change => ({
                    range: change.range,
                    text: originalLines[change.range.startLineNumber - 1]?.slice(
                        change.range.startColumn - 1,
                        change.range.endColumn - 1
                    ) || ''
                }));

                editorInstance.executeEdits('revert', edits);
                editorInstance.pushUndoStop();
                isReverting.current = false;
                return;
            }

            // Validate template structure
            const lines = currentValue.split('\n');
            const line_4_template = /def load_data\(\s*(.*?)\s*\)/.test(lines[3] || '');
            const line_6_template = /df\s*=\s*pd\.read_csv\(\s*(.*?)\s*\)/.test(lines[5] || '');
            if (line_4_template && line_6_template) {
                lastValidContent.current = currentValue;
                setContent(currentValue);
            } else {
                isReverting.current = true;
                editorInstance.setValue(lastValidContent.current);
                isReverting.current = false;
            }
        });
    };

    return (
        <>
            <h1 className="text-center font-bold text-4xl pb-10">Data Preparation</h1>
            <div className="bg-purple-100 p-4 rounded-lg shadow-md w-64">
                <p className="text-purple-800 font-semibold mb-2">File Path Selector</p>

                <select className="bg-purple-500 text-white font-medium rounded-md w-full p-2 focus:outline-none focus:ring-2 focus:ring-purple-700">
                    <option value="" disabled selected>-- Select a Filepath --</option>
                    <option value="a.csv">a.csv</option>
                    <option value="b.csv">b.csv</option>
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
                    suggest: {
                        insertMode: 'replace',
                    },
                    quickSuggestions: true,
                    acceptSuggestionOnEnter: "on"
                }}
            />
        </>
    );
}

export default DataPreparation;