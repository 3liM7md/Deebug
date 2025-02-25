import { Editor } from "@monaco-editor/react";

const modelDefinitionTemplate = `# Template for Model Definition
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense

def build_model():
    \"\"\"
    Define the machine learning model.
    Returns:
        model: A compiled Keras model.
    \"\"\"
    model = Sequential([
        Dense(64, activation='relu', input_shape=(10,)),
        Dense(1, activation='sigmoid')
    ])
    return model
`;

function ModelDefinition({ setContent, content }) {
    return (
        <>
            <h1 className="text-center font-bold text-4xl pb-10">Model Definition</h1>
            <p className="">Model Selector</p>
            <select className="bg-purple-300 rounded-xl">
                <option>Select A Model</option>
                <option>a.csv</option>
                <option>b.csv</option>
            </select>
            <Editor
                height="400px"
                defaultLanguage="python"
                theme="vs-dark"
                value={content || modelDefinitionTemplate}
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

export default ModelDefinition;
