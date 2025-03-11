import { Editor } from "@monaco-editor/react";
import { useState, useRef, useEffect } from "react";

import axios from "axios";
import { useParams } from "react-router-dom";

const trainingConfigTemplate = `# Template for Training Configuration
def train_model(model, data, labels):
    """
    Train the model with the given data.
    Parameters:
        model: The compiled ML model.
        data: Training dataset.
        labels: Labels corresponding to data.
    Returns:
        history: Training history object.
    """
    model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])
    history = model.fit(data, labels, epochs=10, batch_size=32)
    return history
`;

// NEED TO SELECT THE TEXT THAT USER WILL ALTER; DOES NOT WORK IF USER JUST DELETES THE TEXT, AREA NEEDS TO HAVE SOME CONTENT ALWAYS
function TrainingConfig({ setContent, content }) {
    const [editor, setEditor] = useState(null);
    const [monaco, setMonaco] = useState(null);
    const lastValidContent = useRef(content || trainingConfigTemplate);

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
                // Line 12: 
                startLineNumber: 12,
                startColumn: 29,
                endLineNumber: 12,
                endColumn: 80, //allows whole line to be altered after optimizer='
            },
            {
                // Line 13:
                startLineNumber: 13,
                startColumn: 47,
                endLineNumber: 13,
                endColumn: 80, //allows whole line to be altered after epochs=
            }
        ];

        // Restrict edits to the specified template
        editorInstance.onDidChangeModelContent((event) => {
            const currentValue = editorInstance.getValue();
            const lines = currentValue.split('\n');
            const originalLines = originalContent.split('\n');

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
                // Allow changes if they're within the template ranges
                const compileMatch = lines[11]?.match(/model\.compile\(\s*optimizer\s*=\s*['"]([^'"]+)['"],\s*loss\s*=\s*['"]([^'"]+)['"],\s*metrics\s*=\s*\[([^\]]+)\]\s*\)/);
                const fitMatch = lines[12]?.match(/history\s*=\s*model\.fit\(\s*data,\s*labels,\s*epochs\s*=\s*(\d+),\s*batch_size\s*=\s*(\d+)\s*\)/);
                if (compileMatch && fitMatch) {
                    const newValue = originalLines.map((line, index) => {
                        if (index === 11) return lines[11];
                        if (index === 12) return lines[12];
                        return line;
                    }).join('\n');
                    lastValidContent.current = newValue;
                    setContent(newValue);
                } else {
                    editorInstance.setValue(lastValidContent.current); // Revert to last valid content
                }
            } else {
                editorInstance.setValue(lastValidContent.current); // Revert to last valid content instead of original
            }
        });
    };

    return (
        <>
            <h1 className="text-center font-bold text-4xl pb-10">Training Configuration</h1>
            <Editor
                height="400px"
                defaultLanguage="python"
                theme="vs-dark"
                value={content || trainingConfigTemplate}
                onMount={onMount}
                onChange={setContent}
                options={{
                    fontSize: 14,
                    automaticLayout: true,
                }}
            />
        </>
    );
}

export default TrainingConfig;
