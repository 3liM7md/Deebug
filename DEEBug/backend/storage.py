from google.cloud import storage
from flask import Blueprint, jsonify, request
import os
import logging

# Set up logging
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

# Create a Blueprint for storage routes
storage_routes = Blueprint('storage', __name__, url_prefix='/api/storage')

# Initialize Google Cloud Storage client
try:
    BUCKET_NAME = os.getenv('GOOGLE_STORAGE_BUCKET')
    CREDENTIALS_PATH = os.getenv('GOOGLE_APPLICATION_CREDENTIALS')
    PROJECT_ID = os.getenv('GOOGLE_CLOUD_PROJECT')

    storage_client = storage.Client.from_service_account_json(CREDENTIALS_PATH)
    bucket = storage_client.bucket(BUCKET_NAME)

except Exception as e:
    logger.error(f"Error initializing Google Cloud Storage: {str(e)}")
    raise


@storage_routes.route('/list', methods=['GET'])
def list_files():
    try:
        prefix = request.args.get('prefix', '')
        blobs = bucket.list_blobs(prefix=prefix, delimiter='/')

        files = []
        for blob in blobs:
            if blob.name == prefix:
                continue

            files.append({
                'name': blob.name,
                'isDirectory': False,
                'size': blob.size,
                'updated': blob.updated.isoformat() if blob.updated else None
            })

        for prefix in blobs.prefixes:
            files.append({
                'name': prefix,
                'isDirectory': True,
                'size': None,
                'updated': None
            })

        return jsonify({'files': files})

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@storage_routes.route('/file', methods=['GET'])
def get_file():
    try:
        file_name = request.args.get('name')
        if not file_name:
            return jsonify({'error': 'No file name provided'}), 400

        blob = bucket.blob(file_name)

        if not blob.exists():
            return jsonify({'error': 'File not found'}), 404

        content = blob.download_as_text()
        file_type = file_name.split('.')[-1] if '.' in file_name else ''

        return jsonify({
            'content': content,
            'fileType': file_type
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500