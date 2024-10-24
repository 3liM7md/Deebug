from flask import Flask, request, jsonify, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from models import db, gemini
import difflib
import os
import tensorflow as tf
from tensorflow.keras.callbacks import CSVLogger

app = Flask(__name__)
CORS(app)

#  To save TensorFlow log files locally
LOG_FOLDER = os.path.join(os.getcwd(), 'training_logs')

##function to convert test files to text for few-shot learning method with gemini
@app.route('/convert_test_file', methods=['POST'])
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
    with open(file_path,'r') as file:
        content  = file.read()
    return jsonify({'content': content}), 200

## When testing database please change this to your local enviroment 
## not really a good idea to push random stuff to the production database
app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://outreach_proj1:Glowing8Orion8Star@db.cs.dal.ca/outreach_proj1'
db.init_app(app)

with app.app_context():
    db.create_all()

@app.route('/calculate_accuracy', methods=['POST'])
def calculate_accuracy():
    gemini_text = request.json.get("gemini_text")
    accuracy_text = request.json.get("accuracy_text")
    correct_file_path = os.path.join("../../testingPythonFiles/correctFiles", accuracy_text.replace("_buggy.py", "_correct.py"))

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

@app.route('/upload', methods=['POST'])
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

@app.route('/train_with_logging', methods=['POST'])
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

        # Loading dataset and taking MNIST example
        (x_train, y_train), (x_test, y_test) = tf.keras.datasets.mnist.load_data()
        x_train, x_test = x_train / 255.0, x_test / 255.0

        model = tf.keras.models.Sequential([
            tf.keras.layers.Flatten(input_shape=(28, 28)),
            tf.keras.layers.Dense(128, activation='relu'),
            tf.keras.layers.Dropout(0.2),
            tf.keras.layers.Dense(10, activation='softmax')
        ])

        model.compile(optimizer='adam', loss='sparse_categorical_crossentropy', metrics=['accuracy'])

        # CSV Logger to save training logs
        csv_logger = CSVLogger(csv_logger_path, append=False)

        # Train model and save logs
        print("Training model...")
        model.fit(x_train, y_train, epochs=5, validation_data=(x_test, y_test), callbacks=[csv_logger])

        print("Training complete. Logs saved successfully.")
        return jsonify({'message': 'Training complete and logs generated.'}), 200
    except Exception as e:
        print("Error during training: ", str(e))  # Print the error message
        traceback.print_exc()  
        return jsonify({'error': str(e)}), 500

# Endpoint to download the generated log file
@app.route('/download_log/<filename>', methods=['GET'])
def download_log(filename):
    try:
        return send_from_directory(LOG_FOLDER, filename, as_attachment=True)
    except FileNotFoundError:
        return jsonify({'error': 'File not found'}), 404

if __name__ == '__main__':
    app.run(debug=True)


