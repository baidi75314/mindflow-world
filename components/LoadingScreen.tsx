import React, { useEffect, useState } from 'react';

const STEPS = [
  "正在构建世界法则...",
  "正在召唤主角灵魂...",
  "正在编织命运纠葛...",
  "正在进行二次元具象化...",
  "正在注入最终脑洞..."
];

export const LoadingScreen: React.FC = () => {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % STEPS.length);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-4">
      <div className="relative w-24 h-24 mb-8">
        <div className="absolute inset-0 rounded-full border-t-2 border-primary animate-spin"></div>
        <div className="absolute inset-2 rounded-full border-r-2 border-secondary animate-spin animation-delay-150"></div>
        <div className="absolute inset-4 rounded-full border-b-2 border-purple-500 animate-spin animation-delay-300"></div>
      </div>
      
      <p className="text-white text-lg font-medium animate-pulse text-center tracking-widest">
        {STEPS[msgIndex]}
      </p>
    </div>
  );
};