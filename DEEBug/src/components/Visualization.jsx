import NavBar from "./NavBar";
import { Editor } from "@monaco-editor/react";

function Visualization({setContent, content}) {
    return (
        <>
            <NavBar></NavBar>
            <h1 className="text-center font-bold text-4xl pb-10">Visualization</h1>
            <Editor
                height="400px"
                defaultLanguage="python"
                theme="vs-dark"
                value={`#       VISUALIZATION      #\n\n`}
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

export default Visualization;