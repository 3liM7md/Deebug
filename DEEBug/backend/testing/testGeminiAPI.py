# test_gemini_api.py

import requests

BASE_URL = "http://localhost:5000"

# Test the /api/process_file endpoint
def test_process_file():
    payload = {
        "file_content": "def model():\n    return None"
    }
    res = requests.post(f"{BASE_URL}/api/process_file", json=payload)
    print("\n--- /api/process_file ---")
    print(res.json())


# Test the /api/chat endpoint
def test_chat():
    payload = {
        "message": "How can I improve a CNN model?",
        "chat_history": []
    }
    res = requests.post(f"{BASE_URL}/api/chat", json=payload)
    print("\n--- /api/chat ---")
    print(res.json())


# Test the /api/submit_feedback endpoint
def test_submit_feedback():
    payload = {
        "feedback": "Please add dropout for regularization.",
        "initial_output": "def model():\n    return Sequential()"
    }
    res = requests.post(f"{BASE_URL}/api/submit_feedback", json=payload)
    print("\n--- /api/submit_feedback ---")
    print(res.json())


if __name__ == "__main__":
    test_process_file()
    test_chat()
    test_submit_feedback()
