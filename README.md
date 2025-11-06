# Story Generator

A Next.js app that generates up to five user stories from a short prompt using ChatGPT API.

## Features

- **Prompt-to-stories workflow**: Enter a short description (max 250 chars), get up to 5 editable user stories
- **File-based configuration**: All prompts and LLM settings in `config/` directory
- **Editable fields**: Modify Title, Role, Action, Outcome, and Description inline
- **Prompt Overview**: View token usage, latency, cost estimates, and model settings

## Setup

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure API key:**
   Create a `.env` file in the root directory:

   ```bash
   OPENAI_API_KEY=your-openai-api-key-here
   ```

   (See `.env.example` for reference)

3. **Run the development server:**

   ```bash
   npm run dev
   ```

4. **Open the app:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Configuration

### LLM Settings

Edit `config/llm.json` to change:

- Model (default: `gpt-4o-mini`)
- Temperature
- Token limits
- Pricing for cost estimation

### Prompts

Edit `config/prompts.json` to modify the prompt template. Changes take effect after restarting the server.

## Usage

1. Enter a description of what user stories you need (e.g., "Platform Admin role for an online shopping website")
2. Click **Generate**
3. Review and edit the generated stories in the fieldsets
4. Check the **Prompt Overview** for metrics (tokens, latency, cost)

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- TailwindCSS 4
- OpenAI-compatible API

## File Structure

```
/app
  /api/generate/route.ts   # API endpoint for LLM calls
  page.tsx                 # Main UI
/config
  llm.json                 # LLM configuration
  prompts.json             # Prompt templates
/lib
  llmClient.ts             # LLM client wrapper
  cost.ts                  # Cost estimation
```
