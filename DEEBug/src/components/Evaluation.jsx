import { Editor } from "@monaco-editor/react";

const evaluationTemplate = `# Template for Model Evaluation
def evaluate_model(model, test_data, test_labels):
    \"\"\"
    Evaluate the trained model.
    Parameters:
        model: The trained ML model.
        test_data: Test dataset.
        test_labels: Corresponding labels for test data.
    Returns:
        dict: Dictionary containing loss and accuracy.
    \"\"\"
    loss, accuracy = model.evaluate(test_data, test_labels)
    return {'loss': loss, 'accuracy': accuracy}
`;

function Evaluation({ setContent, content }) {
    return (
        <>
            <h1 className="text-center font-bold text-4xl pb-10">Evaluation</h1>
            <Editor
                height="400px"
                defaultLanguage="python"
                theme="vs-dark"
                value={content || evaluationTemplate}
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

export default Evaluation;
