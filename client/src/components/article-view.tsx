import { GeneratedArticle } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Copy, Check } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface ArticleViewProps {
  article: GeneratedArticle;
  onStartNew: () => void;
}

export function ArticleView({ article, onStartNew }: ArticleViewProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return new Date().toLocaleDateString();
    return new Date(timestamp).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '0m 0s';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const handleCopy = async () => {
    try {
      const content = article?.content || '';
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast({
        title: "Copied to clipboard",
        description: "Article content has been copied successfully.",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to copy",
        description: "Could not copy to clipboard.",
      });
    }
  };

  const handleDownload = () => {
    const title = article?.title || 'Untitled Interview';
    const content = article?.content || '';
    const id = article?.id || Date.now().toString();
    
    const blob = new Blob([`${title}\n\n${content}`], {
      type: 'text/plain',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interview-${id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Download started",
      description: "Your article is being downloaded.",
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card className="p-8">
        <div className="space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-display font-bold text-foreground" data-testid="text-article-title">
              {article?.title || 'Untitled Interview'}
            </h1>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>{formatDate(article?.interviewDate)}</span>
              <span>•</span>
              <span>Duration: {formatDuration(article?.duration)}</span>
              <span>•</span>
              <span className="capitalize">{(article?.interviewerType || 'interview').replace('-', ' ')}</span>
            </div>
          </div>
          
          <div className="prose prose-sm max-w-none dark:prose-invert">
            <div 
              className="text-foreground leading-relaxed whitespace-pre-wrap"
              data-testid="text-article-content"
            >
              {article?.content || 'No content available.'}
            </div>
          </div>
        </div>
      </Card>

      <div className="flex items-center justify-between gap-4">
        <Button
          variant="outline"
          onClick={onStartNew}
          data-testid="button-new-interview"
        >
          Start New Interview
        </Button>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={handleCopy}
            data-testid="button-copy-article"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 mr-2" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 mr-2" />
                Copy
              </>
            )}
          </Button>
          <Button
            onClick={handleDownload}
            data-testid="button-download-article"
          >
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
        </div>
      </div>
    </div>
  );
}
