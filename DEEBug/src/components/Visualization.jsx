import { Editor } from "@monaco-editor/react";
import { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";

const visualizationTemplate = `# Template for Model Visualization
import matplotlib.pyplot as plt

def visualize_results(history):
    \"\"\"Visualize training results.\"\"\"
    plt.plot(history.history['accuracy'], label='accuracy')
    plt.plot(history.history['loss'], label='loss')
    plt.legend()
    plt.show()
`;

function Visualization({ setContent }) {
    const { codebaseId } = useParams();
    const [content, setEditorContent] = useState("");

    useEffect(() => {
        const fetchCodebase = async () => {
            if (!codebaseId) return;
            try {
                const response = await axios.get(`/api/get_codebase/${codebaseId}`);
                setEditorContent(response.data.pythonContent || visualizationTemplate);
            } catch (error) {
                setEditorContent(visualizationTemplate);
            }
        };
        fetchCodebase();
    }, [codebaseId]);

    return (
        <>
            <h1 className="text-center font-bold text-4xl pb-10">Visualization</h1>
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

export default Visualization;
