# Use an official Node image
FROM node:18

# Set working directory inside the container
WORKDIR /app

# Copy package files first (better caching)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the project
COPY . .

# Build TypeScript
RUN npm run build

# Expose the port your server listens on
EXPOSE 3000

# Start the server
CMD ["npm", "start"]
