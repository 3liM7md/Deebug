from google.cloud import storage
from flask import Blueprint, jsonify, request
import os
from dotenv import load_dotenv

load_dotenv()

# Create a Blueprint for organizing storage-related routes in Flask
storage_routes = Blueprint('storage', __name__, url_prefix='/api/storage')

# Initialize Google Cloud Storage client with environment variables
try:
    # Retrieve Google Cloud configuration from environment variables
    BUCKET_NAME = os.getenv('GOOGLE_CLOUD_BUCKET_NAME')
    CREDENTIALS_PATH = os.getenv('GOOGLE_APPLICATION_CREDENTIALS')
    PROJECT_ID = os.getenv('GOOGLE_CLOUD_PROJECT_ID')

    # Create storage client using service account credentials
    storage_client = storage.Client.from_service_account_json(CREDENTIALS_PATH)
    # Select the specific bucket to interact with
    bucket = storage_client.bucket(BUCKET_NAME)

except Exception as e:
    raise


@storage_routes.route('/list', methods=['GET'])
def list_files():
    """
    List files and directories in the Google Cloud Storage bucket.

    Query Parameters:
    - prefix: Optional path prefix to filter files/directories

    Returns:
    - JSON list of files and directories with metadata
    """
    try:
        # Get optional path prefix from query parameters
        prefix = request.args.get('prefix', '')

        # List blobs (files) in the bucket with the given prefix
        blobs = bucket.list_blobs(prefix=prefix, delimiter='/')

        # Initialize list to store file/directory information
        files = []

        # Process individual files
        for blob in blobs:
            # Skip the prefix itself
            if blob.name == prefix:
                continue

            # Add file metadata to the list
            files.append({
                'name': blob.name,
                'isDirectory': False,
                'size': blob.size,
                'updated': blob.updated.isoformat() if blob.updated else None
            })

        # Process directories
        for prefix in blobs.prefixes:
            files.append({
                'name': prefix,
                'isDirectory': True,
                'size': None,
                'updated': None
            })

        # Return list of files and directories
        return jsonify({'files': files})

    except Exception as e:
        # Handle and return any errors
        return jsonify({'error': str(e)}), 500


@storage_routes.route('/file', methods=['GET'])
def get_file():
    """
    Retrieve the contents of a specific file from the bucket.

    Query Parameters:
    - name: Full path of the file to retrieve

    Returns:
    - File content and file type
    """
    try:
        # Get file name from query parameters
        file_name = request.args.get('name')
        if not file_name:
            return jsonify({'error': 'No file name provided'}), 400

        # Retrieve the blob (file) from the bucket
        blob = bucket.blob(file_name)

        # Check if file exists
        if not blob.exists():
            return jsonify({'error': 'File not found'}), 404

        # Download file content as text
        content = blob.download_as_text()
        # Determine file type from extension
        file_type = file_name.split('.')[-1] if '.' in file_name else ''

        # Return file content and type
        return jsonify({
            'content': content,
            'fileType': file_type
        })
    except Exception as e:
        # Handle and return any errors
        return jsonify({'error': str(e)}), 500


@storage_routes.route('/upload', methods=['POST'])
def upload_file():
    """
    Upload a file to the Google Cloud Storage bucket.

    JSON Body Parameters:
    - content: File content
    - fileName: Destination file path in the bucket

    Returns:
    - Success message or error
    """
    try:
        # Parse JSON request body
        data = request.get_json()
        content = data.get('content')
        file_name = data.get('fileName')

        # Validate required parameters
        if not content or not file_name:
            return jsonify({'error': 'Content and fileName are required'}), 400

        # Create blob and upload content
        blob = bucket.blob(file_name)
        blob.upload_from_string(content)

        # Confirm successful upload
        return jsonify({'message': 'File uploaded successfully'})
    except Exception as e:
        # Handle and return any errors
        return jsonify({'error': str(e)}), 500