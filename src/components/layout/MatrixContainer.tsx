import React from 'react';

interface MatrixContainerProps {
  children: React.ReactNode;
}

export const MatrixContainer: React.FC<MatrixContainerProps> = ({ children }) => {
  // Генерируем случайные "капли" дождя
  const rainDrops = Array.from({ length: 30 }).map((_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 5}s`,
    duration: `${5 + Math.random() * 5}s`,
    char: String.fromCharCode(0x30A0 + Math.random() * 96) // Случайные иероглифы
  }));

  return (
    <div className="min-h-screen bg-matrix-bg-primary text-matrix-text-primary font-mono relative overflow-hidden">
      
      {/* 1. Слой дождя (Декор) */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-20">
        {rainDrops.map((drop) => (
          <div
            key={drop.id}
            className="absolute top-0 text-matrix-text-secondary animate-matrix-rain text-opacity-60"
            style={{
              left: drop.left,
              animationDelay: drop.delay,
              animationDuration: drop.duration,
              fontSize: `${Math.random() > 0.5 ? '1rem' : '1.5rem'}`
            }}
          >
            {drop.char}
          </div>
        ))}
      </div>

      {/* 2. Слой сетки (Grid) для атмосферы */}
      <div className="fixed inset-0 pointer-events-none z-0" 
           style={{
             backgroundImage: 'linear-gradient(rgba(0, 255, 0, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 0, 0.03) 1px, transparent 1px)',
             backgroundSize: '50px 50px'
           }}>
      </div>

      {/* 3. Контент (Наш интерфейс) */}
      <div className="relative z-10 container mx-auto px-4 py-6">
        {children}
      </div>
    </div>
  );
};