import { useState } from "react";
import { InterviewerPersonality } from "@shared/schema";
import { interviewerPersonalities } from "@/lib/interviewer-personalities";
import { InterviewerCard } from "@/components/interviewer-card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  const [selectedPersonality, setSelectedPersonality] = useState<InterviewerPersonality | null>(null);
  const [, setLocation] = useLocation();

  const handleStartInterview = () => {
    if (selectedPersonality) {
      setLocation(`/interview/${selectedPersonality.id}`);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      
      <div className="container max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-12 space-y-4">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground">
            Voice Interviewer
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Choose your interviewer personality and have a real-time voice conversation.
            Get a professionally written article from your interview.
          </p>
        </div>

        <div className="mb-8">
          <h2 className="text-xl font-semibold text-foreground mb-6 text-center">
            Select Your Interviewer
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {interviewerPersonalities.map((personality) => (
              <InterviewerCard
                key={personality.id}
                personality={personality}
                onSelect={setSelectedPersonality}
                selected={selectedPersonality?.id === personality.id}
              />
            ))}
          </div>
        </div>

        <div className="flex justify-center">
          <Button
            size="lg"
            onClick={handleStartInterview}
            disabled={!selectedPersonality}
            data-testid="button-start-interview"
            className="px-8"
          >
            {selectedPersonality
              ? `Start Interview with ${selectedPersonality.name}`
              : "Select an Interviewer to Begin"}
          </Button>
        </div>
      </div>
    </div>
  );
}
