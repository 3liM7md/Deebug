from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class gemini(db.Model):
    __tablename__ = 'gemini'

    geminiId = db.Column(db.Integer, primary_key=True, autoincrement=True)
    content = db.Column(db.Text, nullable=False)

    def __init__(self,content):
        self.content = content

class Python(db.Model):
    __tablename__ = 'python'
    pythonId = db.Column(db.Integer, primary_key=True)
    content = db.Column(db.String(45), nullable=True)

class TensorFlow(db.Model):
    __tablename__ = 'tensorflow'
    tensorflowId = db.Column(db.Integer, primary_key=True)
    geminiId = db.Column(db.Integer, db.ForeignKey('gemini.geminiId'), nullable=True)
    accuracy = db.Column(db.String(45), nullable=True)

class User(db.Model):
    __tablename__ = 'user'
    userId = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(45), nullable=True)
    password = db.Column(db.String(45), nullable=True)
    email = db.Column(db.String(45), nullable=True)

class Codebase(db.Model):
    __tablename__ = 'codebase'
    codebaseId = db.Column(db.Integer, primary_key=True)
    userId = db.Column(db.Integer, db.ForeignKey('user.userId'), nullable=False)
    geminiId = db.Column(db.Integer, db.ForeignKey('gemini.geminiId'), nullable=False)
    tensorflowId = db.Column(db.Integer, db.ForeignKey('tensorflow.tensorflowId'), nullable=False)
    pythonId = db.Column(db.Integer, db.ForeignKey('python.pythonId'), nullable=False)

    user = db.relationship('User', backref=db.backref('codebases', lazy=True))
    gemini = db.relationship('gemini', backref=db.backref('codebases', lazy=True))
    tensorflow = db.relationship('TensorFlow', backref=db.backref('codebases', lazy=True))
    python = db.relationship('Python', backref=db.backref('codebases', lazy=True))
