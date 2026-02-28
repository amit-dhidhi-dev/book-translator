import { useState, useEffect, useCallback } from 'react';
import { bookJsonSchema, type BookJson, type Chunk } from '@shared/schema';
import { generateChunksFromBook, reconstructBookFromChunks } from '@/lib/chunking';
import { useToast } from './use-toast';

interface TranslatorState {
  originalBook: BookJson | null;
  chunks: Chunk[];
  currentIndex: number;
  fileName: string;
}

const STORAGE_KEY = 'offline-book-translator-state';

export function useTranslator() {
  const { toast } = useToast();
  const [state, setState] = useState<TranslatorState>({
    originalBook: null,
    chunks: [],
    currentIndex: 0,
    fileName: 'translated_book.json',
  });
  const [isLoaded, setIsLoaded] = useState(false);

  // Load state from local storage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.chunks && parsed.originalBook) {
          setState(parsed);
          toast({
            title: "Session Restored",
            description: "Your previous translation progress has been loaded.",
          });
        }
      }
    } catch (e) {
      console.error("Failed to restore session", e);
    } finally {
      setIsLoaded(true);
    }
  }, [toast]);

  // Save to local storage whenever state changes
  useEffect(() => {
    if (isLoaded && state.originalBook) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }, [state, isLoaded]);

  // Warn before unload if there's active work
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (state.chunks.some(c => c.translatedText.length > 0)) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [state.chunks]);

  const loadBook = useCallback((bookData: unknown, fileName: string) => {
    try {
      // Validate with Zod
      const validBook = bookJsonSchema.parse(bookData);
      const generatedChunks = generateChunksFromBook(validBook);
      
      setState({
        originalBook: validBook,
        chunks: generatedChunks,
        currentIndex: 0,
        fileName: fileName.replace('.json', '_translated.json'),
      });

      toast({
        title: "Book Loaded Successfully",
        description: `Prepared ${generatedChunks.length} chunks for translation.`,
      });
      return true;
    } catch (e: any) {
      console.error(e);
      toast({
        variant: "destructive",
        title: "Invalid Book JSON",
        description: "The uploaded file does not match the required schema.",
      });
      return false;
    }
  }, [toast]);

  const updateCurrentTranslation = useCallback((text: string) => {
    setState(prev => {
      const newChunks = [...prev.chunks];
      newChunks[prev.currentIndex] = {
        ...newChunks[prev.currentIndex],
        translatedText: text
      };
      return { ...prev, chunks: newChunks };
    });
  }, []);

  const navigate = useCallback((direction: 'next' | 'prev') => {
    setState(prev => {
      let newIndex = prev.currentIndex;
      if (direction === 'next' && newIndex < prev.chunks.length - 1) newIndex++;
      if (direction === 'prev' && newIndex > 0) newIndex--;
      return { ...prev, currentIndex: newIndex };
    });
  }, []);

  const generateDownload = useCallback(() => {
    if (!state.originalBook) return;
    
    try {
      const finalBook = reconstructBookFromChunks(state.originalBook, state.chunks);
      const jsonString = JSON.stringify(finalBook, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = state.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Download Complete",
        description: "Your translated book has been saved.",
      });
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Export Failed",
        description: "An error occurred while generating the final JSON.",
      });
    }
  }, [state, toast]);

  const resetSession = useCallback(() => {
    if (confirm("Are you sure? This will delete all current progress.")) {
      localStorage.removeItem(STORAGE_KEY);
      setState({
        originalBook: null,
        chunks: [],
        currentIndex: 0,
        fileName: 'translated_book.json',
      });
    }
  }, []);

  return {
    state,
    isLoaded,
    loadBook,
    updateCurrentTranslation,
    navigate,
    generateDownload,
    resetSession,
    currentChunk: state.chunks[state.currentIndex] || null,
  };
}
