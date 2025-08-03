import uuid
import os
import mysql.connector
import hashlib
from dotenv import load_dotenv

load_dotenv()

# Load database credentials
DB_HOSTNAME = os.getenv('DATABASE_HOSTNAME')
DB_PORT = int(os.getenv('DATABASE_PORT'))
DB_NAME = os.getenv('DATABASE_CONNECTIONNAME')
DB_PASSWORD = os.getenv('DATABASE_PASSWORD')
DB_USER = os.getenv('DATABASE_USER')

def get_db_connection():
    return mysql.connector.connect(
        host=DB_HOSTNAME,
        port=DB_PORT,
        user=DB_USER,
        passwd=DB_PASSWORD,
        db=DB_NAME,
        autocommit=True
    )

def hash_token(token):
    """ Hashes the token using SHA-256 for security """
    return hashlib.sha256(token.encode()).hexdigest()

def createToken(userId):
    """ Generate a session token, hash it, and store it in the database """
    token = uuid.uuid4().hex  # Generate unique session token
    hashed_token = hash_token(token)  # Hash the token

    try:
        db = get_db_connection()
        cur = db.cursor()
        cur.execute(
            "UPDATE user SET session_token=%s, session_timeout=NOW() + INTERVAL 1 DAY WHERE userId=%s",
            (hashed_token, userId)
        )
        cur.close()
        db.close()
        return token  # Return the unhashed token for the client
    except Exception as e:
        print("Error creating token:", e)
        return None

def compareTokens(userId, token):
    """ Compare provided token with stored hashed token in the database """
    hashed_token = hash_token(token)  # Hash the received token

    try:
        db = get_db_connection()
        cur = db.cursor()
        cur.execute(
            "SELECT session_token FROM user WHERE userId=%s AND session_timeout > NOW()",
            (userId,)
        )
        result = cur.fetchone()
        cur.close()
        db.close()
        
        if result is None:
            return False  # No valid session found

        stored_token = result[0]
        return stored_token == hashed_token  # Compare stored hash with provided hash

    except Exception as e:
        print("Error comparing tokens:", e)
        return False
