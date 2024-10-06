from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from models import db, gemini
import difflib
import os

app = Flask(__name__)
CORS(app)

app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://outreach_proj1:Glowing8Orion8Star@db.cs.dal.ca/outreach_proj1'
db.init_app(app)

with app.app_context():
    db.create_all()

def calculate_accuracy(file_name, gemini_text):

    correct_file_path = os.path.join("../../testingPythonFiles/correctFiles", file_name.replace("_buggy.py", "_correct.py"))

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
    return f"Accuracy: {accuracy_percentage:.2f}%"

@app.route('/upload', methods=['POST'])
def upload_gemini():
    data = request.json
    gemini_text = data.get('gemini_text')
    accuracy_text = data.get('accuracy_text')

    if gemini_text and accuracy_text:
        # Create a new record in the gemini table
        new_gemini = gemini(content=gemini_text)
        db.session.add(new_gemini)

        db.session.commit()

        # Compare Gemini output with the corresponding correct file
        accuracy = calculate_accuracy(accuracy_text, gemini_text)

        return jsonify({'message': 'Output saved successfully!', 'accuracy': accuracy}), 201

    return jsonify({'message': 'Output text is required!'}), 400

if __name__ == '__main__':
    app.run(debug=True)


