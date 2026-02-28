import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Save, 
  ChevronLeft, 
  ChevronRight, 
  Copy, 
  BookOpen, 
  DownloadCloud, 
  Trash2,
  Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import type { BookJson, Chunk } from '@shared/schema';

interface WorkspaceProps {
  book: BookJson;
  chunk: Chunk | null;
  currentIndex: number;
  totalChunks: number;
  onUpdate: (text: string) => void;
  onNavigate: (dir: 'next' | 'prev') => void;
  onDownload: () => void;
  onReset: () => void;
}

export function TranslationWorkspace({
  book,
  chunk,
  currentIndex,
  totalChunks,
  onUpdate,
  onNavigate,
  onDownload,
  onReset
}: WorkspaceProps) {
  const { toast } = useToast();
  const [copied, setCopied] = React.useState(false);

  const progress = totalChunks > 0 ? ((currentIndex + 1) / totalChunks) * 100 : 0;
  
  const handleCopy = () => {
    if (chunk) {
      navigator.clipboard.writeText(chunk.originalText);
      setCopied(true);
      toast({ title: "Copied to clipboard", duration: 2000 });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!chunk) return null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 glass-card rounded-none border-t-0 border-x-0 px-6 py-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight truncate max-w-[300px] md:max-w-md">
                {book.new_title || "Untitled Book"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {book.new_author ? `by ${book.new_author}` : "Unknown Author"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onReset} className="text-destructive hover:bg-destructive/10">
              <Trash2 className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Reset</span>
            </Button>
            <Button size="sm" onClick={onDownload} className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20">
              <DownloadCloud className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Export JSON</span>
            </Button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center gap-4 text-sm font-medium">
          <span className="text-muted-foreground whitespace-nowrap min-w-[120px]">
            {chunk.sectionTitle}
          </span>
          <Progress value={progress} className="h-2 flex-1" />
          <span className="text-muted-foreground whitespace-nowrap">
            Chunk {currentIndex + 1} / {totalChunks}
          </span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
        
        {/* Left Panel: Original Text */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              Original Text 
              <span className="bg-secondary px-2 py-0.5 rounded-md text-xs normal-case">
                Max 4950 chars
              </span>
            </h2>
            <Button variant="ghost" size="sm" onClick={handleCopy} className="h-8">
              {copied ? <Check className="w-4 h-4 text-green-500 mr-2"/> : <Copy className="w-4 h-4 mr-2" />}
              Copy
            </Button>
          </div>
          
          <div className="flex-1 min-h-[400px] relative rounded-2xl overflow-hidden glass-card">
            <div className="absolute inset-0 bg-stone-50/50 dark:bg-stone-900/50" />
            <textarea
              readOnly
              value={chunk.originalText}
              className="book-text absolute inset-0 w-full h-full p-6 bg-transparent resize-none focus:outline-none text-[15px] sm:text-base selection:bg-primary/20"
            />
          </div>
        </div>

        {/* Right Panel: Translation */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-bold uppercase tracking-wider text-primary flex items-center gap-2">
              Translation
            </h2>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${
              chunk.translatedText.length > 0 ? 'bg-green-500/10 text-green-600' : 'bg-muted text-muted-foreground'
            }`}>
              {chunk.translatedText.length} chars
            </span>
          </div>

          <div className="flex-1 min-h-[400px] relative">
            <textarea
              value={chunk.translatedText}
              onChange={(e) => onUpdate(e.target.value)}
              placeholder="Enter your translation here..."
              className="absolute inset-0 w-full h-full p-6 rounded-2xl border-2 border-border/50 bg-card text-[15px] sm:text-base resize-none transition-all duration-200 focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10 shadow-sm"
              dir="auto"
            />
          </div>
        </div>
      </main>

      {/* Footer Navigation */}
      <footer className="glass-card rounded-none border-b-0 border-x-0 p-4 sticky bottom-0 z-10">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between">
          <Button 
            variant="outline" 
            onClick={() => onNavigate('prev')} 
            disabled={currentIndex === 0}
            className="w-[120px] font-semibold hover:bg-secondary"
          >
            <ChevronLeft className="w-5 h-5 mr-1" /> Prev
          </Button>

          <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground bg-secondary px-4 py-2 rounded-full">
            <Save className="w-4 h-4" /> Auto-saving to local storage
          </div>

          <Button 
            onClick={() => onNavigate('next')} 
            disabled={currentIndex === totalChunks - 1}
            className="w-[120px] font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20"
          >
            Next <ChevronRight className="w-5 h-5 ml-1" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
