# Stage 1: Build the application
FROM node:20-alpine AS build

WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the app source
COPY . .

# Build the application using the script defined in package.json
RUN npm run build

# Stage 2: Create the production image
FROM node:20-alpine

WORKDIR /app

# Copy only the built output and necessary runtime files
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json

# Expose the port your app runs on (NestJS default is 3000, yours is 8080 if custom)
EXPOSE 8080

# Run the application
CMD ["node", "dist/main"]
