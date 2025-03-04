import { Editor } from "@monaco-editor/react";
import { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";

const evaluationTemplate = `# Template for Model Evaluation
def evaluate_model(model, test_data, test_labels):
    \"\"\"Evaluate the trained model.\"\"\"
    loss, accuracy = model.evaluate(test_data, test_labels)
    return {'loss': loss, 'accuracy': accuracy}
`;

function Evaluation({ setContent }) {
    const { codebaseId } = useParams();
    const [content, setEditorContent] = useState("");

    useEffect(() => {
        const fetchCodebase = async () => {
            if (!codebaseId) return;
            try {
                const response = await axios.get(`/api/get_codebase/${codebaseId}`);
                setEditorContent(response.data.pythonContent || evaluationTemplate);
            } catch (error) {
                setEditorContent(evaluationTemplate);
            }
        };
        fetchCodebase();
    }, [codebaseId]);

    return (
        <>
            <h1 className="text-center font-bold text-4xl pb-10">Evaluation</h1>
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

export default Evaluation;
