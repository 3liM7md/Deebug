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
app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://outreach_proj1:Glowing8Orion8Star@db.cs.dal.ca/outreach_proj1'
## below is the local environment where all functionality works locally
## app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://root:root@localhost:3306/deebug'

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
    

# Endpoint to add a codebase entry using SQLAlchemy
@app.route('/add_codebase', methods=['POST'])
def add_codebase():
    data = request.json
    user_id = data.get('userId')
    codebase_id = data.get('codebaseId')
    gemini_id = data.get('geminiId')
    tensorflow_id = data.get('tensorflowId')
    python_id = data.get('pythonId')

    # Get the maximum codebaseId currently in use
    max_codebase = db.session.query(db.func.max(Codebase.codebaseId)).scalar()
    new_codebase_id = max_codebase + 1 if max_codebase is not None else 1  # Start from 1 if no existing codebase


    # Create a new codebase entry
    new_codebase = Codebase(
        codebaseId=new_codebase_id,
        userId=user_id,
        geminiId=gemini_id,
        tensorflowId=tensorflow_id,
        pythonId=python_id
    )
    
    # Add the new codebase to the database
    try:
        db.session.add(new_codebase)
        db.session.commit()
        return jsonify({'message': 'Codebase added successfully!'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
    

@app.route('/delete_codebase/<int:id>', methods=['DELETE'])
def delete_codebase(id):
    codebase = Codebase.query.get(id)
    if not codebase:
        return jsonify({"message": "Codebase not found"}), 404

    try:
        db.session.delete(codebase)
        db.session.commit()
        return jsonify({"message": "Codebase deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": "Error deleting codebase", "error": str(e)}), 500

# Route to fetch a single codebase and its related details by codebaseId
@app.route('/get_codebase/<int:codebaseId>', methods=['GET'])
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
        'pythonContent': codebase.python.content if codebase.python else None
    }

    return jsonify(codebase_data), 200

if __name__ == '__main__':
    app.run(debug=True)


