#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}Starting Next.js Development Server...${NC}"
echo -e "${YELLOW}Port: 3000${NC}"
echo -e "${YELLOW}URL: http://localhost:3000${NC}"
echo "----------------------------------------"

# Run the development server
cd "/Users/svasir/projects/baby lovers/newborn-tracker"
npm run dev