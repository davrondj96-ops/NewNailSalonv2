import React from 'react';

export const NeonBackground: React.FC = () => {
  return (
    <div 
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none transition-colors duration-500"
      style={{ backgroundColor: 'var(--bg)' }}
      aria-hidden="true"
    >
      {/* Blob 1: Top-Left */}
      <div 
        className="absolute -top-32 -left-32 w-[550px] sm:w-[650px] h-[550px] sm:h-[650px] rounded-full filter blur-[60px] sm:blur-[75px] animate-blob-1"
        style={{
          background: 'radial-gradient(circle, var(--blob1) 0%, transparent 70%)',
          opacity: 'var(--blob-opacity)',
        }}
      />

      {/* Blob 2: Middle-Right */}
      <div 
        className="absolute top-[30%] -right-32 w-[500px] sm:w-[600px] h-[500px] sm:h-[600px] rounded-full filter blur-[60px] sm:blur-[75px] animate-blob-2"
        style={{
          background: 'radial-gradient(circle, var(--blob2) 0%, transparent 70%)',
          opacity: 'var(--blob-opacity)',
        }}
      />

      {/* Blob 3: Bottom-Center */}
      <div 
        className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-[600px] sm:w-[750px] h-[600px] sm:h-[750px] rounded-full filter blur-[60px] sm:blur-[80px] animate-blob-3"
        style={{
          background: 'radial-gradient(circle, var(--blob3) 0%, transparent 70%)',
          opacity: 'var(--blob-opacity)',
        }}
      />
    </div>
  );
};
