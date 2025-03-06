import { Editor } from "@monaco-editor/react";
import { useState, useEffect, useEffect } from "react";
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