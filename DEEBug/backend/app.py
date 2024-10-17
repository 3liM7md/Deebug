from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from models import db, gemini, Python, TensorFlow, User, Codebase

app = Flask(__name__)
CORS(app)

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
app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://root:root@localhost:3306/deebug'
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

# Route to fetch all gemini data
@app.route('/get_gemini', methods=['GET'])
def get_gemini():
    gemini_data = gemini.query.all()
    data = [{'geminiId': g.geminiId, 'content': g.content} for g in gemini_data]
    return jsonify(data), 200

# Route to fetch all python data
@app.route('/get_python', methods=['GET'])
def get_python():
    python_data = Python.query.all()
    data = [{'pythonId': p.pythonId, 'content': p.content} for p in python_data]
    return jsonify(data), 200

# Route to fetch all tensorflow data
@app.route('/get_tensorflow', methods=['GET'])
def get_tensorflow():
    tensorflow_data = TensorFlow.query.all()
    data = [{'tensorflowId': t.tensorflowId, 'geminiId': t.geminiId, 'accuracy': t.accuracy} for t in tensorflow_data]
    return jsonify(data), 200

# Route to fetch all user data
@app.route('/get_users', methods=['GET'])
def get_users():
    user_data = User.query.all()
    data = [{'userId': u.userId, 'username': u.username, 'email': u.email} for u in user_data]
    return jsonify(data), 200

# Route to fetch all codebase data
@app.route('/get_codebase', methods=['GET'])
def get_codebase():
    codebase_data = Codebase.query.all()
    data = [
        {
            'codebaseId': cb.codebaseId,
            'userId': cb.userId,
            'geminiId': cb.geminiId,
            'tensorflowId': cb.tensorflowId,
            'pythonId': cb.pythonId
        } for cb in codebase_data
    ]
    return jsonify(data), 200

# Route to fetch all codebases linked to a specific user
@app.route('/get_codebases_for_user/<int:userId>', methods=['GET'])
def get_codebases_for_user(userId):
    # Query codebases by userId
    codebase_data = Codebase.query.filter_by(userId=userId).all()
    
    # Format the response data
    data = [
        {
            'codebaseId': cb.codebaseId,
            'userId': cb.userId,
            'geminiId': cb.geminiId,
            'tensorflowId': cb.tensorflowId,
            'pythonId': cb.pythonId
        } for cb in codebase_data
    ]
    
    # Return the response
    if data:
        return jsonify(data), 200
    else:
        return jsonify({'message': f'No codebases found for user with userId {userId}'}), 404


if __name__ == '__main__':
    app.run(debug=True)


