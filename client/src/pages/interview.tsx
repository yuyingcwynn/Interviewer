import { useEffect, useState, useRef } from "react";
import { useRoute, useLocation } from "wouter";
import { InterviewerType, SessionState, TranscriptMessage, GeneratedArticle } from "@shared/schema";
import { getPersonalityById } from "@/lib/interviewer-personalities";
import { VoiceVisualizer } from "@/components/voice-visualizer";
import { TranscriptDisplay } from "@/components/transcript-display";
import { ArticleView } from "@/components/article-view";
import { DemoTextInput } from "@/components/demo-text-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Pause, Play, Square, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/theme-toggle";
import { apiRequest } from "@/lib/queryClient";
import { useAudioRecorder } from "@/hooks/use-audio-recorder";

export default function Interview() {
  const [, params] = useRoute("/interview/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const interviewerId = params?.id as InterviewerType;
  const personality = getPersonalityById(interviewerId);

  const [sessionState, setSessionState] = useState<SessionState>("idle");
  const [transcript, setTranscript] = useState<TranscriptMessage[]>([]);
  const [duration, setDuration] = useState(0);
  const [article, setArticle] = useState<GeneratedArticle | null>(null);
  const [isGeneratingArticle, setIsGeneratingArticle] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const startTimeRef = useRef<number>(0);
  const durationIntervalRef = useRef<number | null>(null);
  const sessionIdRef = useRef<string>("");
  
  const { isRecording, audioLevel, startRecording, stopRecording } = useAudioRecorder();

  useEffect(() => {
    if (!personality) {
      setLocation("/");
    }
  }, [personality, setLocation]);

  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
    };
  }, []);

  const addTranscriptMessage = (role: "interviewer" | "user", content: string) => {
    const message: TranscriptMessage = {
      id: `${Date.now()}-${Math.random()}`,
      role,
      content,
      timestamp: Date.now(),
    };
    setTranscript((prev) => [...prev, message]);
  };

  const startInterview = async () => {
    if (!personality) return;

    try {
      setSessionState("connecting");

      // Try to start audio recording (optional - for visual feedback only)
      try {
        await startRecording();
      } catch (audioError) {
        console.log("Audio recording not available:", audioError);
        // Continue without audio - text input will be used
      }

      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        setSessionState("connected");
        sessionIdRef.current = `session-${Date.now()}`;
        
        ws.send(JSON.stringify({
          type: "start",
          interviewerType: personality.id,
          voice: personality.voice,
          systemPrompt: personality.systemPrompt,
        }));

        startTimeRef.current = Date.now();
        durationIntervalRef.current = window.setInterval(() => {
          setDuration(Math.floor((Date.now() - startTimeRef.current) / 1000));
        }, 1000);

        setSessionState("interviewing");
        toast({
          title: "Interview started",
          description: `Now speaking with ${personality.name}`,
        });
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === "transcript") {
            addTranscriptMessage(data.role, data.content);
          } else if (data.type === "error") {
            toast({
              variant: "destructive",
              title: "Error",
              description: data.message,
            });
          }
        } catch (error) {
          console.error("Error parsing WebSocket message:", error);
        }
      };

      ws.onerror = () => {
        setSessionState("error");
        stopRecording();
        toast({
          variant: "destructive",
          title: "Connection error",
          description: "Could not connect to the interview service.",
        });
      };

      ws.onclose = () => {
        if (sessionState === "interviewing") {
          setSessionState("ended");
        }
        stopRecording();
      };

      wsRef.current = ws;
    } catch (error) {
      console.error("Failed to start interview:", error);
      setSessionState("error");
      toast({
        variant: "destructive",
        title: "Failed to start interview",
        description: "Could not connect to the interview service.",
      });
    }
  };

  const pauseInterview = () => {
    if (wsRef.current) {
      wsRef.current.send(JSON.stringify({ type: "pause" }));
      setSessionState("paused");
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
    }
  };

  const resumeInterview = () => {
    if (wsRef.current) {
      wsRef.current.send(JSON.stringify({ type: "resume" }));
      setSessionState("interviewing");
      startTimeRef.current = Date.now() - duration * 1000;
      durationIntervalRef.current = window.setInterval(() => {
        setDuration(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 1000);
    }
  };

  const endInterview = async () => {
    stopRecording();
    
    if (wsRef.current) {
      wsRef.current.send(JSON.stringify({ type: "end" }));
      wsRef.current.close();
    }

    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
    }

    setSessionState("ended");

    if (transcript.length > 0) {
      await generateArticle();
    }
  };

  const generateArticle = async () => {
    if (!personality) return;

    setIsGeneratingArticle(true);

    try {
      console.log("Generating article with:", {
        sessionId: sessionIdRef.current,
        transcriptLength: transcript.length,
        interviewerType: personality.id,
        duration,
      });

      const response = await apiRequest("POST", "/api/generate-article", {
        sessionId: sessionIdRef.current,
        transcript,
        interviewerType: personality.id,
        duration,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server error: ${errorText || response.statusText}`);
      }

      const articleData = await response.json();
      console.log("Article data:", articleData);

      if (!articleData || typeof articleData !== 'object') {
        throw new Error("Invalid response format: expected object");
      }

      if (!articleData.title || !articleData.content) {
        console.warn("Article data missing fields:", articleData);
      }

      setArticle({
        id: articleData.id || sessionIdRef.current,
        title: articleData.title || 'Untitled Interview',
        content: articleData.content || 'No content generated.',
        interviewDate: articleData.interviewDate || Date.now(),
        duration: articleData.duration || duration,
        interviewerType: articleData.interviewerType || personality.id,
      } as GeneratedArticle);

      toast({
        title: "Article generated",
        description: "Your interview has been transformed into an article.",
      });
    } catch (error) {
      console.error("Article generation error:", error);
      toast({
        variant: "destructive",
        title: "Failed to generate article",
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setIsGeneratingArticle(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartNew = () => {
    setLocation("/");
  };

  const handleSendMessage = (message: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "user_message",
        content: message,
      }));
    }
  };

  if (!personality) {
    return null;
  }

  if (article) {
    return (
      <div className="min-h-screen bg-background">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <div className="container mx-auto px-4 py-16">
          <ArticleView article={article} onStartNew={handleStartNew} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="absolute top-4 left-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation("/")}
          data-testid="button-back-home"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
      </div>
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="container max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-foreground mb-2">
            {personality.name}
          </h1>
          <p className="text-muted-foreground">{personality.description}</p>
          {sessionState !== "idle" && (
            <div className="mt-4">
              <p className="text-sm text-muted-foreground" data-testid="text-interview-duration">
                Duration: {formatDuration(duration)}
              </p>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          <div className="space-y-6">
            <Card className="p-8">
              <div className="flex flex-col items-center justify-center min-h-[300px]">
                <VoiceVisualizer state={sessionState} audioLevel={audioLevel} />
                
                <div className="mt-8 flex items-center gap-4">
                  {sessionState === "idle" && (
                    <Button
                      size="lg"
                      onClick={startInterview}
                      data-testid="button-start-recording"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Start Interview
                    </Button>
                  )}

                  {sessionState === "interviewing" && (
                    <>
                      <Button
                        variant="outline"
                        onClick={pauseInterview}
                        data-testid="button-pause-interview"
                      >
                        <Pause className="w-4 h-4 mr-2" />
                        Pause
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={endInterview}
                        data-testid="button-end-interview"
                      >
                        <Square className="w-4 h-4 mr-2" />
                        End Interview
                      </Button>
                    </>
                  )}

                  {sessionState === "paused" && (
                    <>
                      <Button
                        onClick={resumeInterview}
                        data-testid="button-resume-interview"
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Resume
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={endInterview}
                        data-testid="button-end-interview"
                      >
                        <Square className="w-4 h-4 mr-2" />
                        End Interview
                      </Button>
                    </>
                  )}

                  {(sessionState === "connecting" || sessionState === "connected") && (
                    <Button disabled>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Connecting...
                    </Button>
                  )}
                </div>

                {sessionState === "ended" && isGeneratingArticle && (
                  <div className="text-center">
                    <Loader2 className="w-8 h-8 mx-auto animate-spin text-primary mb-2" />
                    <p className="text-sm text-muted-foreground">
                      Generating your article...
                    </p>
                  </div>
                )}
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <TranscriptDisplay
              messages={transcript}
              interviewerName={personality.name}
            />
            
            {sessionState === "interviewing" && (
              <Card className="p-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground">
                    Type Your Response
                  </p>
                  <DemoTextInput
                    onSendMessage={handleSendMessage}
                    disabled={sessionState !== "interviewing"}
                  />
                  <p className="text-xs text-muted-foreground">
                    The interviewer will respond to your messages in real-time
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
