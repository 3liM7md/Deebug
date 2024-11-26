from flask import Flask, request, jsonify, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from models import db, gemini, User
import difflib
import os
import subprocess
import sys
import numpy as np
import tensorflow as tf
from modelGenerate import generateModel
from flask_bcrypt import Bcrypt
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import storage routes after setting environment variables
from storage import storage_routes

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

# Load environment variables for database configuration
DB_HOSTNAME = os.getenv('DATABASE_HOSTNAME')
DB_PORT = int(os.getenv('DATABASE_PORT', 3306))
DB_NAME = os.getenv('DATABASE_CONNECTIONNAME')
DB_PASSWORD = os.getenv('DATABASE_PASSWORD')

# Database configuration
app.config['SQLALCHEMY_DATABASE_URI'] = f'mysql+pymysql://{DB_NAME}:{DB_PASSWORD}@{DB_HOSTNAME}/{DB_NAME}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize extensions
db.init_app(app)
bcrypt = Bcrypt(app)

# Register storage routes blueprint
app.register_blueprint(storage_routes)

#  To save TensorFlow log files locally
LOG_FOLDER = os.path.join(os.getcwd(), 'training_logs')
os.makedirs(LOG_FOLDER, exist_ok=True)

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
    try:
        with open(file_path, 'r') as file:
            content = file.read()
        return jsonify({'content': content}), 200
    except FileNotFoundError:
        return jsonify({"error": "File not found!"}), 404

@app.route('/api/calculate_accuracy', methods=['POST'])
def calculate_accuracy():
    gemini_text = request.json.get("gemini_text")
    accuracy_text = request.json.get("accuracy_text")
    correct_file_path = os.path.join("testingPythonfiles/correctFiles", accuracy_text.replace("_buggy.py", "_correct.py"))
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
        new_gemini = gemini(content=gemini_text,accuracy=accuracy_text)
        db.session.add(new_gemini)
        db.session.commit()
        return jsonify({'message': 'Output saved successfully!'}), 201
    return jsonify({'message': 'Output text is required!'}), 400

# TensorFlow Training

@app.route('/api/train_with_logging', methods=['POST'])
def train_with_logging():
    try:
        print("Starting TensorFlow training...")
        csv_logger_path = os.path.join(LOG_FOLDER, 'training_log.csv')  

        # Model is being generated which then helps in logs generation
        log_filename = generateModel(csv_logger_path)
        if not log_filename:
            raise Exception("Failed to generate model logs")

        print("Training complete. Logs saved successfully.")
        return jsonify({'message': 'Training complete and logs generated.', 'log_file': log_filename}), 200
    except Exception as e:
        print(f"Error during training: {e}")
        return jsonify({'error': str(e)}), 500

# To download the generated log file
@app.route('/api/download_log/<filename>', methods=['GET'])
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

    user = User.query.filter((User.username == identifier) | (User.email == identifier)).first()
   
    if user and bcrypt.check_password_hash(user.password, password):
        return jsonify({"message": "Login successful!"}), 200 
    else:
        return jsonify({"error": "Not Existing Account"}), 401

@app.route('/register', methods=['POST'])
def register():
    print("Received registration request")
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')

    existing_user = User.query.filter((User.username == username) | (User.email == email)).first()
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
    with open("temp_script.py", "w") as temp_file:
        temp_file.write(code)
    
    result = subprocess.run([sys.executable, "temp_script.py"], capture_output=True, text=True)

    if result.returncode == 0:
        return jsonify({"output": result.stdout}),200
    else:
        return jsonify({"error": result.stderr},400)

if __name__ == '__main__':
    app.run(debug=True)
