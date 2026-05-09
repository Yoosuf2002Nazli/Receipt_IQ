<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1xa32hlD-HGMU-_IYFh8ZGz9UcsTBVdDp

## Run Locally

**Prerequisites:** Node.js

1. Clone the repository and navigate to the project directory.
2. Install dependencies:
   `npm install`
3. Set up environment variables:
   - Copy `.env.example` to `.env`
   - Fill in your API keys and secrets in `.env`
   - Obtain a Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Obtain a Firebase API key from your Firebase project console
   - Generate a secure JWT secret
4. Start the backend server:
   `cd backend && npm install && npm start`
5. In a new terminal, start the frontend:
   `npm run dev`
