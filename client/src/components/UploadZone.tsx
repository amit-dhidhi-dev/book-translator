import React, { useCallback, useState } from 'react';
import { UploadCloud, FileJson, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface UploadZoneProps {
  onUpload: (data: any, filename: string) => void;
}

export function UploadZone({ onUpload }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback((file: File) => {
    setError(null);
    if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
      setError("Please upload a valid .json file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        onUpload(json, file.name);
      } catch (err) {
        setError("Failed to parse JSON file. Ensure it is valid JSON.");
      }
    };
    reader.readAsText(file);
  }, [onUpload]);

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => setIsDragging(false);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-foreground mb-4">
          Book Translator <span className="text-primary">Pro</span>
        </h1>
        <p className="text-muted-foreground text-lg text-balance">
          A secure, completely offline tool to translate JSON books section by section.
        </p>
      </div>

      <motion.div
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className={`
          relative overflow-hidden rounded-3xl border-2 border-dashed p-12 text-center transition-colors
          ${isDragging ? 'border-primary bg-primary/5' : 'border-border bg-card/50'}
          cursor-pointer shadow-sm hover:shadow-md
        `}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => document.getElementById('file-upload')?.click()}
      >
        <input 
          id="file-upload" 
          type="file" 
          accept=".json,application/json" 
          className="hidden" 
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
        
        <div className="mx-auto flex w-20 h-20 items-center justify-center rounded-full bg-primary/10 mb-6">
          <UploadCloud className="h-10 w-10 text-primary" />
        </div>
        
        <h3 className="text-xl font-semibold mb-2">Drag & Drop your JSON book</h3>
        <p className="text-muted-foreground mb-6">
          or click to browse from your computer
        </p>
        
        <div className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-full bg-secondary text-secondary-foreground">
          <FileJson className="w-4 h-4" />
          Requires standard BookJson schema
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 p-4 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center gap-2"
          >
            <AlertCircle className="w-5 h-5" />
            <span className="font-medium">{error}</span>
          </motion.div>
        )}
      </motion.div>
      
      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-center text-sm text-muted-foreground">
        <div className="p-4 rounded-2xl bg-card border border-border/50">
          <strong className="block text-foreground mb-1">100% Offline</strong>
          No data leaves your browser. Privacy guaranteed.
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border/50">
          <strong className="block text-foreground mb-1">Auto-Saving</strong>
          Progress is saved locally. Resume anytime.
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border/50">
          <strong className="block text-foreground mb-1">Smart Chunking</strong>
          Texts &gt;4950 chars are safely split at sentences.
        </div>
      </div>
    </div>
  );
}
