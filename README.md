# DEEBug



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
### Commands for Front-end
```bash
cd DEEBug
npm install 
npm start
```
### Commands for Back-end
```bash
cd DEEBug/backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
flask run
```

if you encounter an issue while installing the packages, run the following command
```bash
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```