#!/bin/bash

# --- 2. Create backend .env with default values ---
BACKEND_ENV=".env"
echo "Creating $BACKEND_ENV with default values..."
cat > "$BACKEND_ENV" <<EOL
JWT_SECRET=2edb09199de804b46f80c72d90bdcbf3
USE_MEMORY_DB=true
MEMORY_DB_NAME=test-db
MEMORY_DB_PATH=./.temp/db
MEMORY_DB_PORT=27017
MEMORY_DB_VERSION=7.0.0
PORT=5000
FRONTEND_URL=http://localhost:3000
EOL

# --- 3. Create backend/.temp/db directory ---
echo "Creating .temp/db directory..."
mkdir -p .temp/db

echo "Setup complete!"