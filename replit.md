# AI Interviewer App

## Overview
An interactive AI interview application where users can select from different interviewer personalities (Biographer, Larry King, Oprah, Journalist, Podcast Host, Therapist) and have real-time text-based conversations. After the interview concludes, the app generates a professionally written article from the conversation using OpenAI GPT-5.

## Project Architecture

### Frontend (React + TypeScript)
- **Pages:**
  - `/` - Home page with interviewer personality selection
  - `/interview/:id` - Interview session page with real-time voice interaction

- **Key Components:**
  - `InterviewerCard` - Displays interviewer personalities with icons and descriptions
  - `VoiceVisualizer` - Animated visual feedback for voice states (idle, listening, speaking)
  - `TranscriptDisplay` - Real-time transcript of the conversation
  - `ArticleView` - Display and download generated articles
  - `DemoTextInput` - Demo mode for testing without voice input

### Backend (Express + WebSocket)
- **WebSocket Server** (`/ws`) - Handles real-time interview sessions
  - Session management (start, pause, resume, end)
  - Message routing between client and interviewer AI
  - Transcript collection

- **API Endpoints:**
  - `POST /api/generate-article` - Generates article from interview transcript using OpenAI GPT-5

### Data Schema
- `InterviewerPersonality` - Interviewer configuration with system prompts and voice settings
- `InterviewSession` - Session state and transcript management
- `TranscriptMessage` - Individual conversation messages
- `GeneratedArticle` - AI-generated article with metadata

## Technologies
- **Frontend:** React, TypeScript, Wouter (routing), TanStack Query, Tailwind CSS, Shadcn UI
- **Backend:** Express, WebSocket (ws), OpenAI API
- **Design:** Custom design system with Inter & Space Grotesk fonts, voice-specific color tokens

## Features
1. **Interviewer Selection** - 6 unique interviewer personalities with distinct conversational styles
2. **Real-time Interview** - Text-based conversation with visual feedback and state animations
3. **Live Transcript** - See the conversation unfold in real-time with speaker attribution
4. **Article Generation** - AI-powered article creation from interview transcripts using GPT-5
5. **Smart Responses** - Context-aware interviewer responses based on personality type
6. **Dark/Light Theme** - Full theme support with smooth transitions
7. **Article Download** - Save generated articles as text files

## Environment Variables
- `OPENAI_API_KEY` - Required for AI article generation
- `SESSION_SECRET` - For session management

## Recent Changes
- Implemented complete interviewer selection UI with 6 personalities
- Created real-time voice visualization with state-based animations
- Built WebSocket server for interview session management
- Integrated OpenAI GPT-5 for article generation
- Added demo text input mode for testing
- Configured beautiful design system with voice-specific colors

## User Preferences
- Professional, minimal design aesthetic
- Clear visual feedback during voice interactions
- Smooth animations and transitions
- Accessible, responsive interface
