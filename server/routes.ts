import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { generateArticleFromTranscript } from "./openai-client";
import { generateArticleSchema } from "@shared/schema";
import { randomUUID } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // WebSocket server for real-time voice communication
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    console.log('Client connected to interview session');

    let isActive = false;
    let sessionData = {
      interviewerType: '',
      voice: 'alloy' as const,
      systemPrompt: '',
    };

    ws.on('message', async (message: Buffer) => {
      try {
        const data = JSON.parse(message.toString());

        if (data.type === 'start') {
          isActive = true;
          sessionData = {
            interviewerType: data.interviewerType,
            voice: data.voice,
            systemPrompt: data.systemPrompt,
          };

          // Send initial greeting
          setTimeout(() => {
            if (ws.readyState === WebSocket.OPEN) {
              const greeting = getGreeting(sessionData.interviewerType);
              ws.send(JSON.stringify({
                type: 'transcript',
                role: 'interviewer',
                content: greeting,
              }));
            }
          }, 1000);

        } else if (data.type === 'pause') {
          isActive = false;
        } else if (data.type === 'resume') {
          isActive = true;
        } else if (data.type === 'end') {
          isActive = false;
          ws.close();
        } else if (data.type === 'user_message') {
          // Handle user's voice input (transcribed text)
          if (isActive && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
              type: 'transcript',
              role: 'user',
              content: data.content,
            }));

            // Simulate interviewer response
            setTimeout(() => {
              if (ws.readyState === WebSocket.OPEN) {
                const response = getInterviewerResponse(sessionData.interviewerType);
                ws.send(JSON.stringify({
                  type: 'transcript',
                  role: 'interviewer',
                  content: response,
                }));
              }
            }, 1500);
          }
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            type: 'error',
            message: 'Failed to process message',
          }));
        }
      }
    });

    ws.on('close', () => {
      console.log('Client disconnected from interview session');
      isActive = false;
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  });

  // API endpoint for article generation
  app.post('/api/generate-article', async (req, res) => {
    try {
      const validatedData = generateArticleSchema.parse(req.body);

      const { title, content } = await generateArticleFromTranscript(
        validatedData.transcript,
        validatedData.interviewerType,
        validatedData.duration
      );

      const article = {
        id: randomUUID(),
        sessionId: validatedData.sessionId,
        title,
        content,
        interviewerType: validatedData.interviewerType,
        interviewDate: Date.now(),
        duration: validatedData.duration,
      };

      res.json(article);
    } catch (error) {
      console.error('Error generating article:', error);
      res.status(500).json({ error: 'Failed to generate article' });
    }
  });

  return httpServer;
}

// Helper functions for demo responses
function getGreeting(interviewerType: string): string {
  const greetings: Record<string, string> = {
    'biographer': "Hello! I'm delighted to have this opportunity to explore your life story. Let's begin at the beginning - where did you grow up, and what are your earliest memories?",
    'larry-king': "Welcome to the show! Thanks for being here. Let's get right to it - tell me, what's the most important thing people should know about you?",
    'oprah': "Hi there, I'm so glad we're having this conversation today. You know, I believe everyone has a story worth telling. What would you say has been the defining moment of your life so far?",
    'journalist': "Thank you for agreeing to this interview. I'd like to start with some background information. Can you tell me about your current work and what brought you to this point in your career?",
    'podcast-host': "Hey! Welcome to the show, I'm really excited to chat with you today. So, let's just dive right in - what's something you're really passionate about right now?",
    'therapist': "Hello, I appreciate you taking the time to speak with me today. In this space, you can feel free to share whatever feels right for you. What would you like to explore in our conversation today?",
  };

  return greetings[interviewerType] || "Hello! Let's begin our conversation.";
}

function getInterviewerResponse(interviewerType: string): string {
  const responses: Record<string, string[]> = {
    'biographer': [
      "That's fascinating. Can you tell me more about how that experience shaped your perspective?",
      "I'm curious about the details. What was going through your mind at that moment?",
      "How did the people around you react to that decision?",
    ],
    'larry-king': [
      "Interesting. Let me ask you this - what would you do differently if you could go back?",
      "Fair enough. Now, what about your critics? What would you say to them?",
      "Good answer. Here's what I want to know - what's next for you?",
    ],
    'oprah': [
      "Mmm-hmm. And how did that make you feel?",
      "I love that. What did you learn about yourself through that experience?",
      "That's beautiful. What would you say to someone going through something similar?",
    ],
    'journalist': [
      "Can you provide some specific examples or details about that?",
      "What evidence do you have to support that claim?",
      "When exactly did this take place, and who else was involved?",
    ],
    'podcast-host': [
      "Oh wow, that's amazing! What got you into that?",
      "I love it! So what's the craziest thing that's happened to you because of this?",
      "That's so cool. What advice would you give to someone wanting to get started?",
    ],
    'therapist': [
      "I hear what you're saying. How does that connect to the way you see yourself?",
      "That sounds significant. What emotions come up when you reflect on that?",
      "I'm wondering what you might discover if you sat with that feeling a bit longer?",
    ],
  };

  const typeResponses = responses[interviewerType] || ["Tell me more about that."];
  return typeResponses[Math.floor(Math.random() * typeResponses.length)];
}
