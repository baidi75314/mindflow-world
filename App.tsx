
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { InputForm } from './components/InputForm';
import { CharacterCard } from './components/CharacterCard';
import { LoadingScreen } from './components/LoadingScreen';
import { BattleArena } from './components/BattleArena';
import { generateCharacterText, generateCharacterImage, refineCharacterText } from './services/geminiService';
import { GeneratedCharacter, FormData } from './types';
import { AlertCircle, Swords, Wand2 } from 'lucide-react';

const App: React.FC = () => {
  // Navigation State
  const [view, setView] = useState<'generator' | 'arena'>('generator');
  
  // Generator State
  const [step, setStep] = useState<'input' | 'loading' | 'result'>('input');
  const [isRefining, setIsRefining] = useState(false);
  const [character, setCharacter] = useState<GeneratedCharacter | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Initial Generation
  const handleGenerate = async (formData: FormData) => {
    setStep('loading');
    setError(null);
    
    try {
      // 1. Text Generation
      const textData = await generateCharacterText(
        formData.worldView,
        formData.protagonist,
        formData.enemy,
        formData.appearance
      );

      // 2. Image Generation
      const imageBase64 = await generateCharacterImage(textData.description);

      setCharacter({
        ...textData,
        imageUrl: imageBase64
      });
      
      setStep('result');
    } catch (err) {
      console.error(err);
      // 显示真实的 API 错误信息
      setError(`生成失败: ${(err as Error).message}`);
      setStep('input');
    }
  };

  // Refinement (Modification) Logic
  const handleRefine = async (instructions: string) => {
    if (!character) return;
    setIsRefining(true);
    setError(null);

    try {
      const refinedData = await refineCharacterText(character, instructions);
      const imageBase64 = await generateCharacterImage(refinedData.description);

      setCharacter({
        ...refinedData,
        imageUrl: imageBase64
      });

    } catch (err) {
        console.error(err);
        setError(`修改失败: ${(err as Error).message}`);
    } finally {
        setIsRefining(false);
    }
  };

  const handleReset = () => {
    setCharacter(null);
    setStep('input');
    setError(null);
  };

  return (
    <div className="min-h-screen w-full bg-dark bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800 to-dark flex flex-col items-center overflow-x-hidden font-sans">
      
      {/* Navigation Header */}
      <nav className="w-full bg-slate-900/50 backdrop-blur border-b border-slate-700 sticky top-0 z-40">
          <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
              <div className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary cursor-pointer" onClick={() => { setView('generator'); handleReset(); }}>
                  MindFlow World
              </div>
              <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
                  <button 
                    onClick={() => setView('generator')}
                    className={`px-4 py-2 rounded-md text-sm font-bold flex items-center gap-2 transition-all ${view === 'generator' ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                  >
                      <Wand2 className="w-4 h-4" /> 创造
                  </button>
                  <button 
                    onClick={() => setView('arena')}
                    className={`px-4 py-2 rounded-md text-sm font-bold flex items-center gap-2 transition-all ${view === 'arena' ? 'bg-red-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                  >
                      <Swords className="w-4 h-4" /> 对战
                  </button>
              </div>
          </div>
      </nav>

      <main className="w-full flex-grow flex flex-col items-center py-6 sm:py-10 px-4">
        
        {/* VIEW: BATTLE ARENA */}
        {view === 'arena' && <BattleArena />}

        {/* VIEW: GENERATOR */}
        {view === 'generator' && (
            <>
                {step === 'loading' && <LoadingScreen />}
                
                {error && (
                    <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-[60] p-4 bg-red-500/90 backdrop-blur border border-red-400 rounded-xl flex items-center gap-3 text-white shadow-2xl animate-pulse max-w-sm w-full">
                    <AlertCircle className="w-6 h-6 shrink-0" />
                    <p className="text-xs font-medium break-all">{error}</p>
                    <button onClick={() => setError(null)} className="ml-auto text-white/70 hover:text-white">✕</button>
                    </div>
                )}

                {step === 'input' && (
                    <div className="animate-fade-in w-full flex justify-center mt-10">
                        <InputForm onSubmit={handleGenerate} isSubmitting={false} />
                    </div>
                )}

                {step === 'result' && character && (
                    <CharacterCard 
                        data={character} 
                        onReset={handleReset} 
                        onRefine={handleRefine}
                        isRefining={isRefining}
                    />
                )}
            </>
        )}

      </main>

      <footer className="w-full py-6 text-center text-gray-600 text-xs border-t border-slate-800 bg-slate-900/50">
        <p>Powered by SiliconFlow (DeepSeek-V3 & FLUX.1)</p>
        <p className="mt-1 opacity-50">脑洞世界 (MindFlow) © 2024</p>
      </footer>
    </div>
  );
};

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
