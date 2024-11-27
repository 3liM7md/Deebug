from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class gemini(db.Model):
    __tablename__ = 'gemini'

    geminiId = db.Column(db.Integer, primary_key=True, autoincrement=True)
    content = db.Column(db.Text, nullable=False)
    accuracy = db.Column(db.Double, nullable=False)

    def __init__(self,content, accuracy):
        self.content = content
        self.accuracy = accuracy

    def __repr__(self):
         return f"<Feedback {self.id} - {self.file_name}>"
# Define the User model
class User(db.Model):
    userId = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(45), nullable=False)
    email = db.Column(db.String(45), unique=True, nullable=False)
    password = db.Column(db.String(45), nullable=False)


    def __repr__(self):
        return f'<User {self.username}>'
