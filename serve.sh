#!/bin/bash
# Start the site locally at http://localhost:8000 (press Ctrl+C to stop).
cd "$(dirname "$0")"
echo "Site running at http://localhost:8000"
python3 -m http.server 8000
