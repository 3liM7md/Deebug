from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from models import db, gemini

app = Flask(__name__)
CORS(app)

##function to convert test files to text for few-shot learning method with gemini
@app.route('/convert_test_file', methods=['POST'])
def convertTestFileToText():
    FileID = request.json.get('FileID')
    file_path = ""
    match FileID:
        case "ann":
            file_path = "backend/testfilesForGemini/ann_66389707_correct.py"
        case "FNN":
            file_path = "backend/testfilesForGemini/FNN_31556268_correct.py"
        case "rnn":
            file_path = "backend/testfilesForGemini/rnn_51971180_correct.py" 
    with open(file_path,'r') as file:
        content  = file.read()
    return jsonify({'content': content}), 200

## When testing database please change this to your local enviroment 
## not really a good idea to push random stuff to the production database
app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://outreach_proj1:Glowing8Orion8Star@db.cs.dal.ca/outreach_proj1'
db.init_app(app)

with app.app_context():
    db.create_all()

@app.route('/upload', methods=['POST'])
def upload_gemini():
    data = request.json
    gemini_text = data.get('gemini_text')

    if gemini_text:
        # Create a new record in the gemini table
        new_gemini = gemini(content=gemini_text)
        db.session.add(new_gemini)
        db.session.commit()
        return jsonify({'message': 'Output saved successfully!'}), 201

    return jsonify({'message': 'Output text is required!'}), 400


if __name__ == '__main__':
    app.run(debug=True)


