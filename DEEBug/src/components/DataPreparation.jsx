import { Editor } from "@monaco-editor/react";
import { useState } from "react";
import Swal from "sweetalert2";

const dataPreparationTemplate = `# Data Preparation
import pandas as pd

def load_data(filepath):  # DO NOT CHANGE FUNCTION NAME
    \"\"\"Load data from CSV file.\"\"\"
    df = pd.read_csv(filepath)  # Modify filepath & processing logic
    return df
`;

function DataPreparation({ setContent, content }) {
    const [editorContent, setEditorContent] = useState(content || dataPreparationTemplate);

    const validateCode = () => {
        if (!editorContent.includes("def load_data(")) {
            Swal.fire("Error", "Function name `load_data` must not be changed!", "error");
            return false;
        }
        return true;
    };

    return (
        <>
            <h1 className="text-center font-bold text-4xl pb-10">Data Preparation</h1>
            <p className="">File Path Selector</p>
            <select className="bg-purple-300 rounded-xl">
                <option>Select A Filepath</option>
                <option>a.csv</option>
                <option>b.csv</option>
            </select>
            <Editor
                height="400px"
                defaultLanguage="python"
                theme="vs-dark"
                value={editorContent}
                onChange={(value) => setEditorContent(value)}
                options={{ fontSize: 14, readOnly: false, automaticLayout: true }}
            />
            <button
                className="px-4 py-2 bg-blue-500 text-white rounded mt-4"
                onClick={() => validateCode() && setContent(editorContent)}
            >
                Run
            </button>
        </>
    );
}

export default DataPreparation;
