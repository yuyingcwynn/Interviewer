import { z } from "zod";

// Interviewer personalities
export const interviewerTypes = [
  "biographer",
  "larry-king",
  "oprah",
  "journalist",
  "podcast-host",
  "therapist"
] as const;

export type InterviewerType = typeof interviewerTypes[number];

export interface InterviewerPersonality {
  id: InterviewerType;
  name: string;
  description: string;
  icon: string;
  systemPrompt: string;
  voice: "alloy" | "echo" | "fable" | "onyx" | "nova" | "shimmer";
}

// Interview session state
export type SessionState = "idle" | "connecting" | "connected" | "interviewing" | "paused" | "ended" | "error";

// Transcript message
export interface TranscriptMessage {
  id: string;
  role: "interviewer" | "user";
  content: string;
  timestamp: number;
}

// Interview session
export interface InterviewSession {
  id: string;
  interviewerType: InterviewerType;
  startTime: number;
  endTime?: number;
  transcript: TranscriptMessage[];
  state: SessionState;
}

// Generated article
export interface GeneratedArticle {
  id: string;
  sessionId: string;
  title: string;
  content: string;
  interviewerType: InterviewerType;
  interviewDate: number;
  duration: number;
}

// Zod schemas for validation
export const createSessionSchema = z.object({
  interviewerType: z.enum(interviewerTypes),
});

export const generateArticleSchema = z.object({
  sessionId: z.string(),
  transcript: z.array(z.object({
    role: z.enum(["interviewer", "user"]),
    content: z.string(),
    timestamp: z.number(),
  })),
  interviewerType: z.enum(interviewerTypes),
  duration: z.number(),
});

export type CreateSessionInput = z.infer<typeof createSessionSchema>;
export type GenerateArticleInput = z.infer<typeof generateArticleSchema>;
