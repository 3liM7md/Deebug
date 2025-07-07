// testGemini.js

const BASE_URL = "http://localhost:5000";

async function testProcessFile() {
    const res = await fetch(`${BASE_URL}/api/process_file`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            file_content: "def model():\n    return None"
        })
    });
    const data = await res.json();
    console.log("\n--- /api/process_file ---");
    console.log(data);
}

async function testChat() {
    const res = await fetch(`${BASE_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            message: "What is a good optimizer for LSTMs?",
            chat_history: []
        })
    });
    const data = await res.json();
    console.log("\n--- /api/chat ---");
    console.log(data);
}

async function testSubmitFeedback() {
    const res = await fetch(`${BASE_URL}/api/submit_feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            feedback: "Add batch normalization.",
            initial_output: "def model():\n    return Sequential()"
        })
    });
    const data = await res.json();
    console.log("\n--- /api/submit_feedback ---");
    console.log(data);
}

// Run tests
testProcessFile();
testChat();
testSubmitFeedback();
