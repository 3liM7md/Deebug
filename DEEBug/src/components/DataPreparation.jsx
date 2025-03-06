import { Editor } from "@monaco-editor/react";
import { useState,  useEffect } from "react";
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
                value={content || dataPreparationTemplate}
                onChange={setContent}
                options={{ fontSize: 14, readOnly: false, automaticLayout: true }}
            />
        </>
    );
}

export default DataPreparation;