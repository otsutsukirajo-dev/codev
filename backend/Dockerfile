FROM node:22-alpine
WORKDIR /app
COPY backend/package*.json ./backend/
RUN cd backend && npm install --omit=dev
COPY backend/src ./backend/src
COPY database ./database
WORKDIR /app/backend
EXPOSE 3000
CMD ["sh", "-c", "npm run db:migrate && npm start"]
