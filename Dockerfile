# Use official Node.js LTS Alpine image for a small footprint
FROM node:20-alpine AS runner

# Set working directory
WORKDIR /usr/src/app

# Copy package.json and install dependencies (none, but keeps structure)
COPY package.json ./
RUN npm install --production

# Copy application source code
COPY server.js ./
COPY index.html ./

# Expose the port the server runs on
EXPOSE 8080

# Run the server
CMD ["node", "server.js"]
