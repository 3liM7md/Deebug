import { Editor } from "@monaco-editor/react";
import { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";

const trainingConfigTemplate = `# Template for Training Configuration
def train_model(model, data, labels):
    \"\"\"Train the model.\"\"\"
    model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])
    history = model.fit(data, labels, epochs=10, batch_size=32)
    return history
`;

function TrainingConfig({ setContent }) {
    const { codebaseId } = useParams();
    const [content, setEditorContent] = useState("");

    useEffect(() => {
        const fetchCodebase = async () => {
            if (!codebaseId) return;
            try {
                const response = await axios.get(`/api/get_codebase/${codebaseId}`);
                setEditorContent(response.data.pythonContent || trainingConfigTemplate);
            } catch (error) {
                setEditorContent(trainingConfigTemplate);
            }
        };
        fetchCodebase();
    }, [codebaseId]);

    return (
        <>
            <h1 className="text-center font-bold text-4xl pb-10">Training Configuration</h1>
            <Editor
                height="400px"
                defaultLanguage="python"
                theme="vs-dark"
                value={content}
                onChange={setEditorContent}
                options={{ fontSize: 14, readOnly: false, automaticLayout: true }}
            />
        </>
    );
}

export default TrainingConfig;
