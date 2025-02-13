import { Editor } from "@monaco-editor/react";

const trainingConfigTemplate = `# Template for Training Configuration
def train_model(model, data, labels):
    \"\"\"
    Train the model with the given data.
    Parameters:
        model: The compiled ML model.
        data: Training dataset.
        labels: Labels corresponding to data.
    Returns:
        history: Training history object.
    \"\"\"
    model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])
    history = model.fit(data, labels, epochs=10, batch_size=32)
    return history
`;

function TrainingConfig({ setContent, content }) {
    return (
        <>
            <h1 className="text-center font-bold text-4xl pb-10">Training Configuration</h1>
            <Editor
                height="400px"
                defaultLanguage="python"
                theme="vs-dark"
                value={content || trainingConfigTemplate}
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

export default TrainingConfig;
