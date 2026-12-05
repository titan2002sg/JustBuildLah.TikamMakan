FROM python:3.12-slim

WORKDIR /app
COPY index.html styles.css app.js server.py ./

ENV PYTHONUNBUFFERED=1
EXPOSE 8080

CMD ["python3", "server.py"]
