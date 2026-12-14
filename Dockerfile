FROM python:3.12-slim

WORKDIR /app
LABEL org.opencontainers.image.source="https://github.com/HorizonMirza/MR-Coffee" \
      org.opencontainers.image.description="MR Coffee storefront with local checkout"

RUN install -d -m 750 -o 10001 -g 10001 /app/data
COPY server.py .
COPY HTML/ HTML/
COPY CSS/style.css CSS/style.css
COPY js/ js/
COPY img/mr-coffee-icon.png img/mr-coffee-icon.png
COPY img/webp/ img/webp/

USER 10001:10001
EXPOSE 8080
CMD ["python", "-u", "server.py", "--host", "0.0.0.0"]
