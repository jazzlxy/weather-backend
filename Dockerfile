# Dockerfile for backend
# STEP 1: Choose base image (Start point)
#Think of this like: "I want to start with a computer that has Node.js installed"
FROM node:22-alpine

# STEP 2: Set working directory inside container
# Think of this like: "Create a folder called /app and work inside it"
WORKDIR /app

# STEP 3: Copy package files first
# Think of this like: "Copy the shopping list"
COPY package*.json ./

# STEP 4: Install dependencies
# Think of this like: "Go shopping and buy everything on the list"
# download and install your Node.js project's dependencies inside the container image during the build process
RUN npm install

# STEP 5: Copy all my code
# Think of this like: "Move all your stuff into the container"
# First . refers to source directory on your host machine 
# Second . refers to destination directory inside the Docker image 
# To conclude: copy all files and folders from my current project directory on the host machine into the current working directory inside the Docker image
COPY . .

# STEP 6: Tell Docker which port your app uses
# Think of this like: "My restaurant has door number 3000"
EXPOSE 3000

# STEP 7: Command to start your server
# Think of this like: "When container starts, run this command"
# use Node.js runtime (executable program) to execute the script located at src/server.js
# CMD [ "node", "src/server.js" ]
CMD ["npm", "run", "start"]
# both is the same. This calls the npm to execute the start script.
# Purpose: This starts your Express server, which will listen for network requests (e.g on port 3000) and run continuously to serve your application's logic and APIs. 