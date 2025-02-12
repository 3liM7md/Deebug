import NavBar from "./NavBar";
import { Editor } from "@monaco-editor/react";

function DataPreparation({ setContent, content }) {
    return (
        <>
            <NavBar></NavBar>
            <h1 className="text-center font-bold text-4xl pb-10">Data Preparation</h1>
            <Editor
                height="400px"
                defaultLanguage="python"
                theme="vs-dark"
                value={`#       DATA PREPARATION      #\n\n`}
                onChange={(value) => setContent(value)}
                options={{
                    fontSize: 14,
                    readOnly: false,
                    automaticLayout: true,
                }}
            />
        </>
    );
}

export default DataPreparation;
