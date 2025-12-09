# DEEBug
DEEBug is an AI-powered tool designed to assist in testing and improving machine learning (ML) and deep learning (DL) models. It analyzes model outputs to detect bugs, faults, or weaknesses, and provides feedback to enhance model quality. By automating the majority of the debugging process, DEEBug helps reduce developer effort and accelerates model development.

## Getting started

To make it easy for you to get started with DEEBug, follow the installation guide below.

## Installation

- [ ] Install the latest version of [Git](https://git-scm.com/downloads) on your machine.
- [ ] Install the version 3.10 of [Python](https://www.python.org/downloads/release/python-3100/) on your machine. (Make sure to check the box that says "Add Python to PATH")
- [ ] Install the latest version of [Node.js](https://nodejs.org/en) on your machine.
- [ ] clone the repository using the command below
```bash
git clone https://git.cs.dal.ca/courses/csci-x691/deebug.git
```
- [ ] Open the project directory in two seperate terminals to run both the front-end and the back-end
- [ ] If needed, you can use a third terminal to run Git commands for pushing changes.

- [ ] In one terminal start the Front-end
### Commands for Front-end
```bash
cd DEEBug
npm install 
npm start
```
-[ ] In another terminal start the Back-end
### Commands for Back-end on Window
```bash
cd DEEBug/backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
flask run
```
### Commands for Back-end on Mac
```bash
cd DEEBug/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
flask run
```

if you encounter an issue while installing the packages, run the following command
```bash
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

The Tensorflow packages were installed to run across any devices, however,
if you encounter an issue while installing the tensorflow packages then
- [ ] Install the version of [Tensorflow](https://pypi.org/project/tensorflow/2.8.0/#files) that matches your device.