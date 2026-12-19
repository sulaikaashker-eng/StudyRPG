# StudyRPG

Gamified curriculum-focused study web app.

## Features
- Interactive Setup Wizard for Grade, Curriculum, and Stream.
- "Flashback" state management using `localStorage` (Supabase-ready).
- Dual XP Mode for tasks.
- Pomodoro/Open-Session Study Timer.
- AI Hub for planning, quizzing, and exam simulation.
- Dark-mode RPG aesthetic.

## Setup Instructions

1.  **Install Dependencies**:
    ```bash
    npm install
    ```
2.  **Environment Variables**:
    Create a `.env` file based on `.env.example`:
    ```bash
    cp .env.example .env
    ```
    Fill in your Supabase credentials (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) and FreeLLMAPI details (`VITE_LLM_BASE_URL`, `VITE_LLM_API_KEY`, `VITE_LLM_MODEL`).
3.  **Database**:
    Run the `supabase/schema.sql` in your Supabase project's SQL editor to set up the necessary tables.
4.  **Run Development Server**:
    ```bash
    npm run dev
    ```
    Open the URL provided in the terminal (usually `http://localhost:5173`).
