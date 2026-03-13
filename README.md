
# Nib assistant | Nib International Bank

This is a Next.js application integrated with Genkit for AI-powered banking assistance and Firebase for data management.

## 🚀 How It Works

### 1. AI Reasoning Layer
The app utilizes **Genkit** to define specialized "Flows." When a user asks a question:
- The `nib-ai-analysis-flow` fetches live context from Firestore (FAQs, Rates, About Us).
- It sends this context along with the conversation history to **OpenRouter** (`gpt-oss-120b:free`).
- The model uses **Reasoning Mode** to analyze the query before generating a response in either English or Amharic.

### 2. Real-time Data Sync
- **Firestore**: Acts as the single source of truth for FAQs, Exchange Rates, and Services.
- **Admin Panel (`/admin`)**: Allows bank administrators to update content without writing code. Changes are reflected instantly in the chatbot.
- **LocalStore**: A client-side simulation layer that ensures the app remains functional even during initial setup or offline states.

### 3. Smart UI Components
The chat doesn't just return text. It renders:
- **Tables**: For Exchange Rates.
- **Accordions**: For searchable FAQs.
- **Portals**: For external banking links.
- **KYC Flows**: Multi-step verification (Account -> PIN) for sensitive queries.

## 🛠 Getting Started in VS Code

### 1. Prerequisites
- **Node.js**: v18 or later.
- **VS Code Extensions**: ESLint, Tailwind CSS IntelliSense.

### 2. Environment Setup
Create a `.env` file in the root:
```env
OPENROUTER_API_KEY=sk-or-v1-...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
```

### 3. Installation
```bash
npm install
```

### 4. Running the App
```bash
npm run dev
```
The app will be available at [http://localhost:9002](http://localhost:9002).

## 🆘 Git Troubleshooting: "Invalid username or token"

If you see an error like `remote: Invalid username or token` when pushing to GitHub, follow these steps:

### 1. Generate a Personal Access Token (PAT)
1. Go to GitHub **Settings** > **Developer settings** > **Personal access tokens** > **Tokens (classic)**.
2. Click **Generate new token (classic)**.
3. Select the `repo` scope and click **Generate token**.
4. **Copy the token immediately**.

### 2. Update your local Repository
Run the following command in your terminal, replacing `<YOUR_TOKEN>` with the token you just copied:

```bash
git remote set-url origin https://<YOUR_TOKEN>@github.com/Tadelachewu/nibbot.git
```

### 3. Try Pushing Again
```bash
git push -u origin bot1
```
