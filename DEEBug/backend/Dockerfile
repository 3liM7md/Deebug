FROM python:3.10-slim

WORKDIR /usr/src/app/backend

COPY ../requirements.txt ./
RUN pip install -r requirements.txt

ENV FLASK_APP=app.py

EXPOSE 5000

CMD ["flask", "run", "--host=0.0.0.0", "--port=5000"]