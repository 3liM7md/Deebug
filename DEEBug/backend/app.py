from storage import storage_routes
from flask import Flask, request, jsonify, send_from_directory, send_file
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from models import db, gemini, Python, TensorFlow, User, Codebase
import difflib
import os
import subprocess
import sys
import numpy as np
import tensorflow as tf
from tensorflow.keras.callbacks import CSVLogger
from modelGenerate import generateModel
from flask_bcrypt import Bcrypt
from dotenv import load_dotenv
import base64
import Auth
import json
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
from email.mime.text import MIMEText
from base64 import urlsafe_b64encode
from Auth import createToken
from Auth import compareTokens
from openai import OpenAI
import re

# Load environment variables
load_dotenv()

# Define LLM models for model selection
LLM_MODELS = [
    {
        'name': 'Gemini 2.0 Flash',
        'id': 'google/gemini-2.0-flash-001'
    },
    {
        'name': 'Gemini 2.0 Flash Lite',
        'id': 'google/gemini-2.0-flash-lite-001',
    },
    {
        'name': 'DeepSeek R1 0528',
        'id': 'deepseek/deepseek-r1-0528:free'
    },
    {
        'name': 'Qwen 3 32B',
        'id': 'qwen/qwen3-32b:free'
    },
    {
        'name': 'Mistral Small 3.2 24B',
        'id': 'mistralai/mistral-small-3.2-24b-instruct:free'
    }
]

# OpenRouter client configuration
client = OpenAI(
  base_url="https://openrouter.ai/api/v1",
  api_key=os.getenv('OPENROUTER_API_KEY'),
)

# Import storage routes after setting environment variables

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

#  To save TensorFlow log files locally
LOG_FOLDER = os.path.join(os.getcwd(), 'training_logs')

# Function for pipeline to test the code is running


@app.route('/', methods=['GET'])
def test():
    return 'API Works!', 200
# Function to convert test files to text for few-shot learning method with gemini



@app.route('/api/convert_test_file', methods=['POST'])
def convertTestFileToText():
    FileID = request.json.get('FileID')
    file_path = ""
    match FileID:
        case "ann":
            file_path = "testfilesForGemini/ann_66389707_correct.py"
        case "FNN":
            file_path = "testfilesForGemini/FNN_31556268_correct.py"
        case "rnn":
            file_path = "testfilesForGemini/rnn_51971180_correct.py"
    with open(file_path, 'r') as file:
        content = file.read()
    return jsonify({'content': content}), 200


# Load environment variables for database configuration
DB_HOSTNAME = os.getenv('DATABASE_HOSTNAME')
DB_PORT = int(os.getenv('DATABASE_PORT'))
DB_NAME = os.getenv('DATABASE_CONNECTIONNAME')
DB_PASSWORD = os.getenv('DATABASE_PASSWORD')
DB_USER = os.getenv('DATABASE_USER')

# Database configuration
app.config['SQLALCHEMY_DATABASE_URI'] = f'mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOSTNAME}:{DB_PORT}/{DB_NAME}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize database
db.init_app(app)
bcrypt = Bcrypt(app)
# Register storage routes blueprint
app.register_blueprint(storage_routes)


# Endpoint to process feedback and generate a new response from Gemini
@app.route('/api/submit_feedback', methods=['POST'])
def submit_feedback():
    data = request.json
    feedback = data.get('feedback')
    initial_output = data.get('initial_output')  # Initial improved code

    if not feedback or not initial_output:
        return jsonify({'message': 'Feedback and initial output are required'}), 400

    # Send feedback to OpenRouter and initial improved code
    try:
        prompt = f"Here is the current improved code:\n{initial_output}\n\nBased on the following feedback, please improve the code:\n{feedback}"
        completion = client.chat.completions.create(
            model="google/gemini-2.0-flash-001",
            messages=[{"role": "user", "content": prompt}]
        )
        refined_code = completion.choices[0].message.content
        return jsonify({'refined_output': refined_code}), 200
    except Exception as e:
        print("Error processing feedback with OpenRouter:", e)
        return jsonify({'message': 'Error processing feedback with OpenRouter'}), 500


@app.route('/api/calculate_accuracy', methods=['POST'])
def calculate_accuracy():
    gemini_text = request.json.get("gemini_text")
    accuracy_text = request.json.get("accuracy_text")
    correct_file_path = os.path.join(
        "testingPythonfiles/correctFiles", accuracy_text.replace("_buggy.py", "_correct.py"))
    if not os.path.exists(correct_file_path):
        return "Correct file not found!"
    with open(correct_file_path, 'r') as f:
        correct_content = f.read()
    gemini_lines = gemini_text.splitlines()
    correct_lines = correct_content.splitlines()
    diff = difflib.unified_diff(gemini_lines, correct_lines)
    diff_count = sum(1 for _ in diff)
    # Calculate the accuracy based difference
    total_lines = max(len(gemini_lines), len(correct_lines))
    accuracy_percentage = (total_lines - diff_count) / total_lines * 100
    # Returning the accuracy with two decimal precision
    return jsonify({'accuracy_percentage': accuracy_percentage}), 200


@app.route('/api/upload', methods=['POST'])
def upload_gemini():
    data = request.json
    gemini_text = data.get('gemini_text')
    accuracy_text = data.get('accuracy_text')
    if gemini_text and accuracy_text:
        # Create a new record in the gemini table
        new_gemini = gemini(content=gemini_text, accuracy=accuracy_text)
        db.session.add(new_gemini)
        db.session.commit()
        return jsonify({'message': 'Output saved successfully!'}), 201
    return jsonify({'message': 'Output text is required!'}), 400


# Endpoint for chat functionality
@app.route('/api/chat', methods=['POST'])
def chat_with_gemini():
    data = request.json
    message = data.get('message')
    chat_history = data.get('chat_history', [])
    selected_model = data.get('selected_model', "google/gemini-2.0-flash-001")

    if not message:
        return jsonify({'message': 'Message is required'}), 400

    # Validate selected model against LLM models
    allowed_model_ids = [model['id'] for model in LLM_MODELS]
    if selected_model not in allowed_model_ids:
        return jsonify({'message': 'Invalid model selected'}), 400

    try:
        # Get response
        completion = client.chat.completions.create(
            model=selected_model,
            messages=chat_history
        )
        response = completion.choices[0].message.content
        
        return jsonify({
            'response': response,
            'status': 'success'
        }), 200
    except Exception as e:
        print("Error processing chat with Gemini:", e)
        return jsonify({'message': 'Error processing chat with Gemini'}), 500


# Endpoint for processing uploaded files with Gemini
@app.route('/api/process_file', methods=['POST'])
def process_file_with_gemini():
    data = request.json
    file_content = data.get('file_content')

    if not file_content:
        return jsonify({'message': 'File content is required'}), 400

    try:
        # Read example files for few-shot learning
        with open("testfilesForGemini/ann_66389707_correct.py", 'r') as f:
            ann_example = f.read()
        with open("testfilesForGemini/FNN_31556268_correct.py", 'r') as f:
            fnn_example = f.read()
        with open("testfilesForGemini/rnn_51971180_correct.py", 'r') as f:
            rnn_example = f.read()
        
        # Create prompt with examples
        prompt = f"""Provide a fix to this deep learning model:
                    {file_content}

                    The following examples are corrected models:
                    <EXAMPLE>{ann_example}</EXAMPLE>
                    <EXAMPLE>{fnn_example}</EXAMPLE>
                    <EXAMPLE>{rnn_example}</EXAMPLE>
                    """
        
        # Generate response
        completion = client.chat.completions.create(
            model="google/gemini-2.0-flash-001",
            messages=[{"role": "user", "content": prompt}]
        )
        gemini_text = completion.choices[0].message.content
        
        # Extract code and feedback
        code_regex = r'```python\n([\s\S]*?)```'
        code_match = re.search(code_regex, gemini_text)
        
        if code_match:
            code_only = code_match.group(1).strip()
            feedback = re.sub(code_regex, '', gemini_text).strip()
        else:
            code_only = gemini_text
            feedback = ''
        
        return jsonify({
            'gemini_text': gemini_text,
            'code_only': code_only,
            'feedback': feedback,
            'status': 'success'
        }), 200
    except Exception as e:
        print("Error processing file with OpenRouter:", e)
        return jsonify({'message': 'Error processing file with OpenRouter'}), 500


# Endpoint for processing feedback on improved code
@app.route('/api/process_feedback', methods=['POST'])
def process_feedback_with_gemini():
    data = request.json
    feedback = data.get('feedback')
    gemini_output = data.get('gemini_output')

    if not feedback or not gemini_output:
        return jsonify({'message': 'Feedback and gemini output are required'}), 400

    try:
        prompt = f"Here is the revised version of the code:\n{gemini_output}\n\nBased on the following feedback, please make further improvements:\n{feedback}"
        completion = client.chat.completions.create(
            model="google/gemini-2.0-flash-001",
            messages=[{"role": "user", "content": prompt}]
        )
        processed_feedback = completion.choices[0].message.content
        
        return jsonify({
            'processed_feedback': processed_feedback,
            'status': 'success'
        }), 200
    except Exception as e:
        print("Error processing feedback with OpenRouter:", e)
        return jsonify({'message': 'Error processing feedback with OpenRouter'}), 500

# Route to fetch user details by userId


@app.route('/api/get_user_details/<int:userId>/<string:session_token>', methods=['GET'])
def get_user_details(userId, session_token):
    if not Auth.compareTokens(userId, session_token):
        return jsonify({'message': 'User not authenticated'}), 403

    # Query the User table by userId
    user = User.query.get(userId)
    print("test test test")

    # Check if the user exists
    if not user:
        return jsonify({"message": "User not found"}), 404

    # Format the response with user details
    user_data = {
        'userId': user.userId,
        'username': user.username,
        'email': user.email,
        # Be cautious including password in response if in a real app; here only for demonstration
        'password': user.password
    }

    return jsonify(user_data), 200

# Route to fetch all LLM models
@app.route('/api/models', methods=['GET'])
def get_models():
    return jsonify(LLM_MODELS), 200


# Route to fetch all codebases linked to a specific user


@app.route('/api/get_codebases_for_user/<int:userId>/<string:session_token>', methods=['GET'])
def get_codebases_for_user(userId, session_token):
    try:
        # Query codebases by userId
        codebase_data = Codebase.query.filter_by(userId=userId).all()

        # Format the response data
        data = [
            {
                'codebaseId': cb.codebaseId,
                'userId': cb.userId,
                'geminiId': cb.geminiId,
                'geminiContent': cb.gemini.content if cb.gemini else None,
                'geminiAccuracy': cb.gemini.accuracy if cb.gemini else None,
                'tensorflowId': cb.tensorflowId,
                'tensorflowAccuracy': cb.tensorflow.accuracy if cb.tensorflow else None,
                'pythonId': cb.pythonId,
                'pythonContent': cb.python.content if cb.python else None,
                'codebase_name': cb.codebase_name,
                'codebase_desc': cb.codebase_desc,
                'modelType': cb.modelType
            } for cb in codebase_data
        ]

        # Return the response
        if data:
            return jsonify(data), 200
        else:
            return jsonify({'message': f'No codebases found for user with userId {userId}'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# Endpoint to add a codebase entry using SQLAlchemy
@app.route('/api/add_codebase', methods=['POST'])
def add_codebase():
    data = request.json
    user_id = data.get('userId')
    gemini_id = data.get('geminiId')
    tensorflow_id = data.get('tensorflowId')
    python_id = data.get('pythonId')
    session_token = data.get('session_token')
    codebase_name = data.get("title")
    codebase_desc = data.get("description")
    modelType = data.get("modelType")

    print(codebase_name)

    if not user_id or not session_token:
        return jsonify({'error': 'Missing userId or session_token'}), 400

    if not Auth.compareTokens(user_id, session_token):
        print(f" Auth failed for user {user_id} with token {session_token}")
        return jsonify({'message': 'User not authenticated'}), 403

    try:
        #  Debugging: Check existing max_codebase
        max_codebase = db.session.query(
            db.func.max(Codebase.codebaseId)).scalar()
        new_codebase_id = (max_codebase + 1) if max_codebase else 1

        print(f"Creating new codebase with ID: {new_codebase_id}")

        #  Create new codebase entry in DB
        new_codebase = Codebase(
            codebaseId=new_codebase_id,
            userId=user_id,
            geminiId=gemini_id,  # Can be None
            tensorflowId=tensorflow_id,  # Can be None
            pythonId=python_id,  # Can be None
            codebase_name=codebase_name,
            codebase_desc=codebase_desc,
            modelType=modelType
        )

        db.session.add(new_codebase)
        db.session.commit()

        #  Ensure the ID is saved in the database
        saved_codebase = Codebase.query.get(new_codebase_id)
        if not saved_codebase:
            print(" ERROR: Codebase not found after commit!")
            raise Exception("Codebase was not properly saved to the database.")

        #  RETURN the `codebaseId`
        return jsonify({
            'message': 'Codebase added successfully!',
            'codebaseId': new_codebase_id
        }), 201

    except Exception as e:
        db.session.rollback()
        print(f" Error adding codebase: {str(e)}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/change_codebase_details', methods=['POST'])
def change_codebase_details():
    data = request.json
    title = data.get('title')
    description = data.get('description')
    codebase_id = data.get('codebase_id')
    modelType = data.get('modelType')

    codebase = Codebase.query.get(codebase_id)

    if not codebase:
        return jsonify({"message": "Codebase not found"}), 404

    try:
        codebase = Codebase.query.get(codebase_id)

        codebase.codebase_name = title
        codebase.codebase_desc = description
        codebase.modelType = modelType

        db.session.commit()

        return jsonify({"message": "Codebase edited successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": "Error editing codebase", "error": str(e)}), 500


@app.route('/api/save_code', methods=['POST'])
def save_code():
    data = request.get_json()
    user_id = data.get('user_id')
    codebase_id = data.get('codebase_id')
    code = data.get('code')

    if not user_id or not codebase_id or not code:
        return jsonify({"error": "Missing required fields"}), 400

    # FIXED: Use /tmp directory (only writable location in App Engine)
    user_scripts_dir = f"/tmp/userScripts/{user_id}"
    os.makedirs(user_scripts_dir, exist_ok=True)
    file_path = os.path.join(user_scripts_dir, f"{codebase_id}_script.py")

    try:
        with open(file_path, "a") as file:
            file.write(code)
        return jsonify({"message": "Code saved successfully!"}), 200
    except Exception as e:
        return jsonify({"error": f"Error saving file: {str(e)}"}), 500


@app.route('/api/delete_codebase/<int:codebaseId>/<string:session_token>', methods=['DELETE'])
def delete_codebase(codebaseId, session_token):
    #  Fetch codebase from DB
    codebase = Codebase.query.get(codebaseId)

    if not codebase:
        print(f" Codebase {codebaseId} not found in database.")
        return jsonify({"message": "Codebase not found"}), 404

    #  Ensure authentication
    if not Auth.compareTokens(codebase.userId, session_token):
        print(f" Unauthorized delete attempt for codebase {codebaseId}")
        return jsonify({'message': 'User not authenticated'}), 403

    try:
        #  Delete codebase entry from DB
        db.session.delete(codebase)
        db.session.commit()

        print(f" Codebase {codebaseId} deleted successfully.")
        return jsonify({"message": "Codebase deleted successfully"}), 200

    except Exception as e:
        db.session.rollback()
        print(f" Error deleting codebase {codebaseId}: {str(e)}")
        return jsonify({"message": "Error deleting codebase", "error": str(e)}), 500


# Route to fetch a single codebase and its related details by codebaseId
@app.route('/api/get_codebase/<int:codebaseId>', methods=['GET'])
def get_codebase_by_id(codebaseId):
    # Query for the specific codebase by its ID
    codebase = Codebase.query.get(codebaseId)

    # Check if the codebase exists
    if not codebase:
        return jsonify({"message": "Codebase not found"}), 404

    # Format the response with related data
    codebase_data = {
        'codebaseId': codebase.codebaseId,
        'userId': codebase.userId,
        'geminiId': codebase.geminiId,
        'geminiContent': codebase.gemini.content if codebase.gemini else None,
        'tensorflowId': codebase.tensorflowId,
        'tensorflowAccuracy': codebase.tensorflow.accuracy if codebase.tensorflow else None,
        'pythonId': codebase.pythonId,
        'pythonContent': codebase.python.content if codebase.python else None,
        'codebase_name': codebase.codebase_name,
        'codebase_desc': codebase.codebase_desc,
        'modelType': codebase.modelType
    }

    return jsonify(codebase_data), 200


@app.route('/train_with_logging', methods=['POST'])
# TensorFlow Training
@app.route('/api/train_with_logging', methods=['POST'])
def train_with_logging():
    try:
        print("Starting TensorFlow training...")

        # Ensure the log folder exists
        if not os.path.exists(LOG_FOLDER):
            print(f"Creating log folder at {LOG_FOLDER}")
            os.makedirs(LOG_FOLDER)
        else:
            print(f"Log folder exists at {LOG_FOLDER}")

        # Path for CSV logger
        csv_logger_path = os.path.join(LOG_FOLDER, 'training_log.csv')
        print(f"Log will be saved to: {csv_logger_path}")

        # To generate model and dataset
        model, X, Y = generateModel()

        # CSV Logger to save training logs
        csv_logger = CSVLogger(csv_logger_path, append=False)

        # Train model and save logs
        print("Training model...")
        model.fit(X, Y, epochs=150, batch_size=128,
                  validation_split=0.1, callbacks=[csv_logger])

        print("Training complete. Logs saved successfully.")
        return jsonify({'message': 'Training complete and logs generated.'}), 200
    except Exception as e:
        print("Error during training: ", str(e))  # Print the error message
        return jsonify({'error': str(e)}), 500

# To download the generated log file


@app.route('/download_log/<filename>', methods=['GET'])
def download_log(filename):
    try:
        return send_from_directory(LOG_FOLDER, filename, as_attachment=True)
    except FileNotFoundError:
        return jsonify({'error': 'File not found'}), 404


@app.route('/login', methods=['POST'])
def login():
    print("Received login request")
    data = request.get_json()
    identifier = data.get('identifier')
    password = data.get('password')

    user = User.query.filter((User.username == identifier) | (
        User.email == identifier)).first()

    if user and bcrypt.check_password_hash(user.password, password):
        session_token = Auth.createToken(user.userId)
        return jsonify({
            "message": "Login successful!",
            "userId": user.userId,
            "session_token": session_token
        }), 200
    else:
        return jsonify({"error": "Invalid credentials"}), 401


@app.route('/register', methods=['POST'])
def register():
    print("Received registration request")
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')

    existing_user = User.query.filter(
        (User.username == username) | (User.email == email)).first()
    if existing_user:
        return jsonify({"error": "Username or email already exists"}), 409

    password_hash = bcrypt.generate_password_hash(password).decode('utf-8')

    new_user = User(username=username, email=email, password=password_hash)

    db.session.add(new_user)
    db.session.commit()

    return jsonify({"message": "User registered successfully!"}), 201


@app.route('/api/run_code', methods=['POST'])
def run_code():
    data = request.get_json()
    code = data.get('code')
    user_id = data.get('user_id')
    codebase_id = data.get('codebase_id')
    mode = data.get('type')
    data_file_path = data.get('data_file_path')
    file_content = data.get('fileContent', '')  # NEW: Get the actual CSV content

    print(f"[RUN_CODE] Received request:")
    print(f"  User: {user_id}, Codebase: {codebase_id}")
    print(f"  Mode: {mode}, Filename: {data_file_path}")
    print(f"  File content length: {len(file_content) if file_content else 0}")

    if not all([code, user_id, codebase_id, mode]):
        return jsonify({"error": "Missing required parameters"}), 400

    # FIXED: Use /tmp directory (only writable location in App Engine)
    directory = f"/tmp/userScripts/{user_id}/{codebase_id}"
    os.makedirs(directory, exist_ok=True)

    # NEW: Save the uploaded CSV content to /tmp
    if file_content and data_file_path:
        csv_filepath_in_tmp = f"/tmp/datasets/{data_file_path}"
        os.makedirs(os.path.dirname(csv_filepath_in_tmp), exist_ok=True)
        
        with open(csv_filepath_in_tmp, 'w') as f:
            f.write(file_content)
        print(f"[RUN_CODE] Saved dataset to: {csv_filepath_in_tmp}")
    elif data_file_path:
        print(f"[RUN_CODE] WARNING: Filename provided but no file content")
        return jsonify({"error": "No dataset file content provided"}), 400

    file_name = os.path.join(directory, f"{codebase_id}_script.py")

    # FIXED: Updated to use /tmp paths
    supervised_main_script = f'''
import pandas as pd
import os
from io import StringIO
import sys

if __name__ == "__main__":
    csv_filepath = "/tmp/datasets/{data_file_path}"  # Using /tmp path
    model_name = "{codebase_id}"  # Using codebase_id as model name
    output_dir = "/tmp/userScripts/{user_id}/{codebase_id}/output"
    os.makedirs(output_dir, exist_ok=True)
    
    # Rest of the following code is fixed and cannot be modified
    result = load_data(csv_filepath)  

    if result[0] is None:
        print("Error: Unable to load data. Exiting...")
    else:
        try:
            if len(result) == 6:  # Case with labels (Supervised Learning)
                X_train, Y_train, X_val, Y_val, X_test, Y_test = result
                model = build_model(output_dir=output_dir)
                history, trained_model, X_test, Y_test = train_model(model, X_train, Y_train, model_name, output_dir=output_dir)
                results = evaluate_model(trained_model, X_test, Y_test, history=history, output_dir=output_dir)

                visualize_results(history, output_dir=output_dir)
                trained_model.save(os.path.join(output_dir, f'{{model_name}}.h5'))
                summary_str = StringIO()
                original_stdout = sys.stdout
                sys.stdout = summary_str
                trained_model.summary()
                sys.stdout = original_stdout
                with open(os.path.join(output_dir, 'model_summary_after_training.txt'), 'w') as f:
                    f.write(summary_str.getvalue())
            else:
                print("Error: Dataset is not suitable for supervised learning. Exiting...")
        except Exception as e:
            print(f"Error during execution: {{str(e)}}")
            import traceback
            traceback.print_exc()
'''

    # FIXED: Updated to use /tmp paths
    unsupervised_main_script = f'''
import pandas as pd
import os
from io import StringIO
import sys

if __name__ == "__main__":
    csv_filepath = "/tmp/datasets/{data_file_path}"  # Using /tmp path
    model_name = "{codebase_id}"  # Using codebase_id as model name
    output_dir = "/tmp/userScripts/{user_id}/{codebase_id}/output"
    os.makedirs(output_dir, exist_ok=True)
    
    # Rest of the following code is fixed and cannot be modified
    result = load_data(csv_filepath)  

    if result[0] is None:
        print("Error: Unable to load data. Exiting...")
    else:
        try:
            if len(result) == 3:  # Case without labels (Unsupervised Learning)
                X_train, X_val, X_test = result
                model = build_model(output_dir=output_dir)
                history, trained_model, X_test, _ = train_model(model, X_train, None, model_name, output_dir=output_dir)
                results = evaluate_model(trained_model, X_test, history=history, output_dir=output_dir)

                visualize_results(history, output_dir=output_dir)
                trained_model.save(os.path.join(output_dir, f'{{model_name}}.h5'))
                summary_str = StringIO()
                original_stdout = sys.stdout
                sys.stdout = summary_str
                trained_model.summary()
                sys.stdout = original_stdout
                with open(os.path.join(output_dir, 'model_summary_after_training.txt'), 'w') as f:
                    f.write(summary_str.getvalue())
            else:
                print("Error: Dataset is not suitable for unsupervised learning. Exiting...")
        except Exception as e:
            print(f"Error during execution: {{str(e)}}")
            import traceback
            traceback.print_exc()
'''

    main_script = supervised_main_script if mode == "supervised" else unsupervised_main_script

    full_code = code + "\n\n" + main_script

    with open(file_name, "w") as temp_file:
        temp_file.write(full_code)

    python_executable = get_python_executable()

    print(f"[RUN_CODE] Executing script: {file_name}")
    result = subprocess.run([python_executable, file_name],
                            capture_output=True, text=True)

    print(f"[RUN_CODE] Return code: {result.returncode}")
    print(f"[RUN_CODE] Output length: {len(result.stdout)}")

    if result.returncode == 0:
        return jsonify({"output": result.stdout}), 200
    else:
        print(f"[RUN_CODE] Error: {result.stderr}")
        return jsonify({"error": result.stderr}), 400


@app.route('/api/get_code', methods=['GET'])
def get_code():
    user_id = request.args.get('user_id')
    codebase_id = request.args.get('codebase_id')

    if not user_id or not codebase_id:
        return jsonify({"error": "Missing user_id or codebase_id"}), 400

    # FIXED: Use /tmp directory
    file_path = f"/tmp/userScripts/{user_id}/{codebase_id}/{codebase_id}_script.py"

    if os.path.exists(file_path):
        try:
            with open(file_path, "r") as file:
                code_content = file.read()
            return jsonify({"code": code_content}), 200
        except Exception as e:
            return jsonify({"error": f"Error reading file: {str(e)}"}), 500
    else:
        print(
            f"️ No existing content found for codebase {codebase_id}, returning default template.")
        return jsonify({"code": "# New Codebase\n\n# Start coding here..."}), 200


@app.route('/api/get_plot', methods=["GET"])
def get_plot_by_user_id():
    user_id = request.args.get('user_id')
    codebase_id = request.args.get('codebase_id')

    # FIXED: Use /tmp directory
    file_path = f"/tmp/userScripts/{user_id}/{codebase_id}/output/training_plot.png"

    if not os.path.exists(file_path):
        return jsonify({"error": "Plot file not found"}), 404

    with open(file_path, "rb") as img_file:
        image_base64 = base64.b64encode(img_file.read()).decode("utf-8")
        return jsonify({"image": f"data:image/png;base64,{image_base64}"})


@app.route('/api/get_filepaths', methods=["GET"])
def get_filepaths():

    directory = "./credentials/datasets"

    files = os.listdir(directory)

    return jsonify(files)


def get_python_executable():
    """
    Determine the appropriate Python executable to use.
    Returns the venv Python executable if available, otherwise sys.executable.
    """
    # Check if running in a virtual environment
    venv_path = os.getenv('venv')
    if venv_path:
        # Use the Python executable from the venv
        if os.name == 'nt':  # Windows
            return os.path.join(venv_path, 'Scripts', 'python.exe')
        else:  # Unix/Linux/Mac
            return os.path.join(venv_path, 'bin', 'python')
    # Fallback to the system Python (used in Docker)
    return sys.executable


# Load configuration from emailconfig.json
with open('emailconfig.json', 'r') as config_file:
    config = json.load(config_file)

REFRESH_TOKEN = config["REFRESH_TOKEN"]
CLIENT_ID = config["CLIENT_ID"]
CLIENT_SECRET = config["CLIENT_SECRET"]
USER_EMAIL = config["USER"]


def send_email(to_email, subject, body):
    """Send an email using Gmail API with OAuth2."""
    try:
        creds = Credentials.from_authorized_user_info({
            "refresh_token": REFRESH_TOKEN,
            "client_id": CLIENT_ID,
            "client_secret": CLIENT_SECRET
        })

        if not creds.valid:
            creds.refresh(Request())

        service = build('gmail', 'v1', credentials=creds)

        message = MIMEText(body)
        message["to"] = to_email
        message["from"] = USER_EMAIL
        message["subject"] = subject

        encoded_message = urlsafe_b64encode(message.as_bytes()).decode()

        send_message = {"raw": encoded_message}
        service.users().messages().send(userId="me", body=send_message).execute()

        return True

    except Exception as e:
        print("Error sending email:", str(e))
        return False


@app.route('/request-password-reset', methods=['POST'])
def request_password_reset():
    data = request.get_json()
    email = data.get('email')

    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({"error": "User with this email does not exist."}), 404

    session_token = createToken(user.userId)

    user.session_token = session_token
    db.session.commit()

    reset_link = f"http://localhost:3000/reset-password?session_token={session_token}"

    email_body = f"""
    Hello,
 
    You requested to reset your password. Click the link below to reset it:
    {reset_link}
 
    If you didn't request this, please ignore this email.
 
    Regards,
    Your Team
    """

    email_sent = send_email(email, "Password Reset Request", email_body)

    if email_sent:
        return jsonify({"message": "Password reset email sent successfully!"}), 200
    else:
        return jsonify({"error": "Failed to send email"}), 500


@app.route('/reset-password', methods=['POST'])
def reset_password():
    data = request.get_json()
    session_token = data.get('session_token')
    new_password = data.get('password')

    user = User.query.filter_by(session_token=session_token).first()
    if not user:
        return jsonify({"error": "Invalid or expired session token"}), 400

    hashed_password = bcrypt.generate_password_hash(
        new_password).decode('utf-8')

    user.password = hashed_password
    user.session_token = None
    db.session.commit()

    return jsonify({"message": "Password successfully updated!"}), 200


if __name__ == '__main__':
    app.run(debug=True)