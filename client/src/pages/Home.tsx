import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslator } from '@/hooks/use-translator';
import { UploadZone } from '@/components/UploadZone';
import { TranslationWorkspace } from '@/components/TranslationWorkspace';

export default function Home() {
  const { 
    state, 
    isLoaded, 
    loadBook, 
    updateCurrentTranslation, 
    navigate, 
    generateDownload,
    resetSession,
    currentChunk
  } = useTranslator();

  // Prevent flashing content while checking local storage
  if (!isLoaded) return null;

  return (
    <AnimatePresence mode="wait">
      {state.originalBook && state.chunks.length > 0 ? (
        <motion.div
          key="workspace"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="w-full min-h-screen"
        >
          <TranslationWorkspace 
            book={state.originalBook}
            chunk={currentChunk}
            currentIndex={state.currentIndex}
            totalChunks={state.chunks.length}
            onUpdate={updateCurrentTranslation}
            onNavigate={navigate}
            onDownload={generateDownload}
            onReset={resetSession}
          />
        </motion.div>
      ) : (
        <motion.div
          key="upload"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.3 }}
          className="w-full min-h-screen flex items-center justify-center bg-background/50"
        >
          <UploadZone onUpload={loadBook} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
