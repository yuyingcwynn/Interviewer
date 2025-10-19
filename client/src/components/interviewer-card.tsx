import { InterviewerPersonality } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { BookOpen, Mic2, Heart, FileText, Radio, Brain } from "lucide-react";
import { LucideIcon } from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  BookOpen,
  Mic2,
  Heart,
  FileText,
  Radio,
  Brain,
};

interface InterviewerCardProps {
  personality: InterviewerPersonality;
  onSelect: (personality: InterviewerPersonality) => void;
  selected?: boolean;
}

export function InterviewerCard({ personality, onSelect, selected }: InterviewerCardProps) {
  const Icon = iconMap[personality.icon] || BookOpen;

  return (
    <Card
      className={`p-6 cursor-pointer transition-all hover-elevate active-elevate-2 ${
        selected ? "border-primary border-2" : ""
      }`}
      onClick={() => onSelect(personality)}
      data-testid={`card-interviewer-${personality.id}`}
    >
      <div className="flex flex-col items-center text-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <Icon className="w-8 h-8 text-primary" />
        </div>
        <div className="space-y-2">
          <h3 className="font-display font-semibold text-lg text-foreground">
            {personality.name}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {personality.description}
          </p>
        </div>
      </div>
    </Card>
  );
}
