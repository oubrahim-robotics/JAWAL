FROM python:3.14-slim

WORKDIR /app

# ffmpeg not required by edge-tts, but curl is handy for container healthchecks
RUN apt-get update && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app
COPY scripts ./scripts

# Audio generated at request time (live scans + demo regeneration) is cached here.
# Mount a volume at this path in production so it survives container restarts.
RUN mkdir -p app/data/audio_cache

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
