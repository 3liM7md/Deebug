# FROM node:16

# WORKDIR /usr/src/app

# COPY ../package*.json ./

# RUN npm install

# COPY . .

# EXPOSE 3001

# CMD ["npm", "start"]

# Use a slim Python 3.9 image
FROM python:3.9-slim

# Set the working directory inside the container
WORKDIR /usr/src/app

# Copy the requirements.txt file and install the dependencies
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application code
COPY . .

# Expose the port your Flask app will run on
EXPOSE 3001

# Command to run your Flask app
CMD ["python", "app.py"]



