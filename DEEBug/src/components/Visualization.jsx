import { Editor } from "@monaco-editor/react";

const visualizationTemplate = `# Template for Model Visualization
import matplotlib.pyplot as plt

def visualize_results(history):
    \"\"\"
    Visualize training results.
    Parameters:
        history: Training history object.
    \"\"\"
    plt.plot(history.history['accuracy'], label='accuracy')
    plt.plot(history.history['loss'], label='loss')
    plt.legend()
    plt.show()
`;

function Visualization({ setContent, content }) {
    return (
        <>
            <h1 className="text-center font-bold text-4xl pb-10">Visualization</h1>
            <Editor
                height="400px"
                defaultLanguage="python"
                theme="vs-dark"
                value={content || visualizationTemplate}
                onChange={setContent}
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
