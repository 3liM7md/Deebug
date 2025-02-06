import uuid
import os
# import MySQLdb
import mysql.connector
from dotenv import load_dotenv

load_dotenv()

DB_HOSTNAME = os.getenv('DATABASE_HOSTNAME')
DB_PORT = int(os.getenv('DATABASE_PORT', 3306))
DB_NAME = os.getenv('DATABASE_CONNECTIONNAME')
DB_PASSWORD = os.getenv('DATABASE_PASSWORD')


db = mysql.connector.connect(host=DB_HOSTNAME,    # your host, usually localhost
                     user=DB_NAME,         # your username
                     passwd=DB_PASSWORD,  # your password
                     db=DB_NAME, autocommit=True)        # name of the data base

# you must create a Cursor object. It will let
#  you execute all the queries you need
cur = db.cursor()

# Use all the SQL you like




def createToken(userId):
    token = uuid.uuid4().hex
    print(token)
    cur.execute(f"UPDATE user SET session_token='{token}', session_timeout=NOW() + INTERVAL 1 DAY WHERE userId={userId}")
    # db.commit()
    return token


def compareTokens(userId, token):
    # compare the token in database and the current token 
    cur.execute(f"SELECT session_token FROM user WHERE userId={userId} AND session_timeout>NOW()")
    savedToken = cur.fetchone()[0]
    if(savedToken == token):
        return True
    else:
        raise Exception("Invalid token")
    
