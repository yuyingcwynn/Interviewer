import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send } from "lucide-react";

interface DemoTextInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
}

export function DemoTextInput({ onSendMessage, disabled }: DemoTextInputProps) {
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSendMessage(message.trim());
      setMessage("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type your response..."
        disabled={disabled}
        data-testid="input-demo-message"
        className="flex-1"
      />
      <Button
        type="submit"
        disabled={!message.trim() || disabled}
        data-testid="button-send-message"
      >
        <Send className="w-4 h-4" />
      </Button>
    </form>
  );
}
