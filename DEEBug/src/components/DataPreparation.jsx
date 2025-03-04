import { Editor } from "@monaco-editor/react";
import { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom"; //  Get codebaseId from URL

const dataPreparationTemplate = `# Data Preparation
import pandas as pd

def load_data(filepath):  # DO NOT CHANGE FUNCTION NAME
    \"\"\"Load data from CSV file.\"\"\"
    df = pd.read_csv(filepath)  # Modify filepath & processing logic
    return df
`;

function DataPreparation({ setContent }) {
    const { codebaseId } = useParams(); //  Get the codebaseId from the URL
    const [content, setEditorContent] = useState("");

    useEffect(() => {
        const fetchCodebase = async () => {
            if (!codebaseId) {
                console.error("No codebaseId provided!");
                return;
            }

            try {
                const response = await axios.get(`/api/get_codebase/${codebaseId}`);
                if (response.status === 200 && response.data.pythonContent) {
                    setEditorContent(response.data.pythonContent);  //  Load existing content
                } else {
                    console.warn("No existing content, loading default template.");
                    setEditorContent(dataPreparationTemplate); //  Use default template
                }
            } catch (error) {
                console.error("Error fetching codebase:", error);
                setEditorContent(dataPreparationTemplate);  //  Default template in case of failure
            }
        };

        fetchCodebase();
    }, [codebaseId]);

    return (
        <>
            <h1 className="text-center font-bold text-4xl pb-10">Data Preparation</h1>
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

export default DataPreparation;
