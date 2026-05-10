#!/usr/bin/env sh
# Simple "wait for TCP host:port" helper for containers.
set -e

HOST="$1"
PORT="$2"

if [ -z "$HOST" ] || [ -z "$PORT" ]; then
  echo "Usage: wait-for.sh host port"
  exit 1
fi

echo "Waiting for $HOST:$PORT..."

while ! nc -z "$HOST" "$PORT"; do
  sleep 1
done

echo "$HOST:$PORT is available."