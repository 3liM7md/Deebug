require('dotenv').config({ path: '../.env' });

// cloudStorage.js
const { Storage } = require('@google-cloud/storage');

// Initialize Google Cloud Storage
const storage = new Storage({
  projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
  keyFilename: process.env.GOOGLE_CLOUD_KEYFILE,
});

const bucketName = process.env.GOOGLE_CLOUD_BUCKET_NAME;
const bucket = storage.bucket(bucketName);

// Function to generate a unique file ID
const testFileId = "test"

// Function to upload a file to Google Cloud Storage
exports.uploadFile = async (content, fileType)   => {
  const fileId = testFileId;
  const fileName = `${fileId}.${fileType}`;
  const file = bucket.file(fileName);

  await file.save(content, {
    metadata: {
      contentType: `text/${fileType}`,
    },
  });

  return fileId;
};

// Function to retrieve a file from Google Cloud Storage
exports.retrieveFile = async (fileId) => {
  const [files] = await bucket.getFiles({ prefix: fileId });

  if (files.length === 0) {
    throw new Error('File not found');
  }

  const file = files[0];
  const [content] = await file.download();
  const fileType = file.name.split('.').pop();

  return {
    content: content.toString('utf-8'),
    fileType,
  };
};

exports.listFiles = async () => {
  const [files] = await bucket.getFiles();
  return files.map(file => ({
    id: file.name.split('.')[0],
    name: file.name,
    type: file.name.split('.').pop()
  }));
};