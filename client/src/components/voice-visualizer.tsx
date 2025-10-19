import { SessionState } from "@shared/schema";
import { useEffect, useState } from "react";

interface VoiceVisualizerProps {
  state: SessionState;
  audioLevel?: number;
}

export function VoiceVisualizer({ state, audioLevel = 0 }: VoiceVisualizerProps) {
  const [pulseScale, setPulseScale] = useState(1);

  useEffect(() => {
    if (state === "interviewing" && audioLevel > 0) {
      setPulseScale(1 + audioLevel * 0.3);
    } else {
      setPulseScale(1);
    }
  }, [audioLevel, state]);

  const getStateColor = () => {
    switch (state) {
      case "idle":
        return "bg-voice-idle";
      case "connecting":
      case "connected":
        return "bg-voice-processing";
      case "interviewing":
        return audioLevel > 0.1 ? "bg-voice-speaking" : "bg-voice-listening";
      case "paused":
        return "bg-voice-idle";
      case "error":
        return "bg-destructive";
      default:
        return "bg-voice-idle";
    }
  };

  const getStateLabel = () => {
    switch (state) {
      case "idle":
        return "Ready to start";
      case "connecting":
        return "Connecting...";
      case "connected":
        return "Connected";
      case "interviewing":
        return audioLevel > 0.1 ? "Speaking" : "Listening";
      case "paused":
        return "Paused";
      case "ended":
        return "Interview ended";
      case "error":
        return "Connection error";
      default:
        return "";
    }
  };

  const shouldAnimate = state === "connecting" || state === "interviewing";

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative w-32 h-32 flex items-center justify-center">
        <div
          className={`absolute inset-0 rounded-full ${getStateColor()} transition-all duration-300 ${
            shouldAnimate ? "animate-pulse" : ""
          }`}
          style={{
            transform: `scale(${pulseScale})`,
            opacity: 0.2,
          }}
        />
        <div
          className={`absolute inset-4 rounded-full ${getStateColor()} transition-all duration-200`}
          style={{
            transform: `scale(${pulseScale})`,
            opacity: 0.4,
          }}
        />
        <div
          className={`absolute inset-8 rounded-full ${getStateColor()} transition-all duration-150`}
          style={{
            transform: `scale(${pulseScale})`,
          }}
        />
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-muted-foreground" data-testid="text-voice-state">
          {getStateLabel()}
        </p>
      </div>
    </div>
  );
}
