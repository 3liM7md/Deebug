import { Editor } from "@monaco-editor/react";
import { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";

const modelDefinitionTemplate = `# Template for Model Definition
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense

def build_model():
    \"\"\"Define the ML model.\"\"\"
    model = Sequential([
        Dense(64, activation='relu', input_shape=(10,)),
        Dense(1, activation='sigmoid')
    ])
    return model
`;

function ModelDefinition({ setContent }) {
    const { codebaseId } = useParams();
    const [content, setEditorContent] = useState("");

    useEffect(() => {
        const fetchCodebase = async () => {
            if (!codebaseId) return;
            try {
                const response = await axios.get(`/api/get_codebase/${codebaseId}`);
                setEditorContent(response.data.pythonContent || modelDefinitionTemplate);
            } catch (error) {
                setEditorContent(modelDefinitionTemplate);
            }
        };
        fetchCodebase();
    }, [codebaseId]);

    return (
        <>
            <h1 className="text-center font-bold text-4xl pb-10">Model Definition</h1>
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

export default ModelDefinition;
