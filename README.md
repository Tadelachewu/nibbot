# Nib assistant | Nib International Bank

This is a Next.js application integrated with Genkit for AI-powered banking assistance and Firebase for data management.

## Getting Started in VS Code

Follow these steps to get the project running locally on your machine.

### 1. Prerequisites
- **Node.js**: Ensure you have Node.js (v18 or later) installed.
- **VS Code Extensions**: Recommended to install the "ESLint" and "Tailwind CSS IntelliSense" extensions.

### 2. Environment Setup
Create a `.env` file in the root directory and add your OpenRouter API key:
```env
OPENROUTER_API_KEY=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
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
```

### 3. Installation
Open the VS Code terminal (Ctrl+`) and run:
```bash
npm install
```

### 4. Running the Development Server
To start the Next.js application:
```bash
npm run dev
```
The app will be available at [http://localhost:9002](http://localhost:9002).

### 5. Running Genkit (AI Debugging)
To test and debug Genkit flows (reasoning, branch locator, etc.) in the Genkit UI:
```bash
npm run genkit:dev
```
This will open the Genkit Developer UI, usually at [http://localhost:4000](http://localhost:4000).

## Project Structure
- `/src/app`: Next.js pages and layouts.
- `/src/app/admin`: The Admin Dashboard for managing FAQs and Services.
- `/src/ai/flows`: Genkit AI reasoning and specialized banking flows.
- `/src/components`: Reusable UI components (ShadCN).
- `/src/firebase`: Firebase configuration and custom hooks.

## Accessing the Admin Panel
Navigate to [http://localhost:9002/admin](http://localhost:9002/admin) to manage:
- FAQs (English/Amharic)
- Exchange Rates (Manual/API toggle)
- Banking Services
- User Notifications/Reports
