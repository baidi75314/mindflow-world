
import React, { useState, useRef } from 'react';
import { Upload, Swords, AlertCircle, Trophy, Skull } from 'lucide-react';
import { simulateBattle } from '../services/geminiService';

export const BattleArena: React.FC = () => {
  const [leftImage, setLeftImage] = useState<string | null>(null);
  const [rightImage, setRightImage] = useState<string | null>(null);
  const [isBattling, setIsBattling] = useState(false);
  const [battleLog, setBattleLog] = useState<string | null>(null);
  const [winner, setWinner] = useState<'left' | 'right' | 'draw' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const logContainerRef = useRef<HTMLDivElement>(null);

  const handleImageUpload = (side: 'left' | 'right') => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (side === 'left') setLeftImage(reader.result as string);
        else setRightImage(reader.result as string);
        // Reset battle state on new upload
        setWinner(null);
        setBattleLog(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const startBattle = async () => {
    if (!leftImage || !rightImage) return;
    
    setIsBattling(true);
    setError(null);
    setBattleLog("正在分析双方战力数据...连接异世界战场...");
    setWinner(null);

    try {
      const result = await simulateBattle(leftImage, rightImage);
      setBattleLog(result.log);
      
      // Add a small delay for dramatic effect before showing visual winner
      setTimeout(() => {
          setWinner(result.winner);
          // Scroll to bottom
          if (logContainerRef.current) {
             logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
          }
      }, 500);

    } catch (err) {
      setError("战斗模拟连接中断 (API Error)");
      setBattleLog("战场连接失败...");
    } finally {
      setIsBattling(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 animate-fade-in">
      <div className="text-center mb-8">
        <h2 className="text-3xl md:text-5xl font-bold italic text-white tracking-tighter uppercase drop-shadow-[0_0_15px_rgba(239,68,68,0.8)]">
          <span className="text-red-500">Battle</span> Arena
        </h2>
        <p className="text-gray-400 mt-2">上传两张角色卡，AI 视觉引擎将模拟史诗对决</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6 items-stretch justify-center relative">
        
        {/* Left Fighter */}
        <div className={`relative flex-1 bg-slate-900 border-2 rounded-2xl overflow-hidden transition-all duration-1000 ${
            winner === 'right' ? 'border-gray-800 grayscale opacity-50 scale-95' : 
            winner === 'left' ? 'border-amber-400 shadow-[0_0_30px_rgba(251,191,36,0.5)] scale-105 z-10' : 
            'border-slate-700 hover:border-slate-500'
        }`}>
            {winner === 'left' && (
                <div className="absolute top-4 left-4 z-20 bg-amber-500 text-black font-bold px-3 py-1 rounded-full flex items-center gap-1 animate-bounce">
                    <Trophy className="w-4 h-4" /> WINNER
                </div>
            )}
            {winner === 'right' && (
                <div className="absolute top-4 left-4 z-20 bg-gray-700 text-gray-400 font-bold px-3 py-1 rounded-full flex items-center gap-1">
                    <Skull className="w-4 h-4" /> DEFEATED
                </div>
            )}

            <div className="h-64 md:h-96 w-full bg-black relative flex items-center justify-center group cursor-pointer">
                {leftImage ? (
                    <img src={leftImage} alt="Fighter 1" className="w-full h-full object-contain" />
                ) : (
                    <div className="text-gray-600 flex flex-col items-center">
                        <Upload className="w-12 h-12 mb-2 opacity-50" />
                        <span>点击上传角色卡 A</span>
                    </div>
                )}
                
                {/* Upload Overlay */}
                <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleImageUpload('left')} 
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    disabled={isBattling}
                />
            </div>
            <div className="p-4 bg-slate-800 text-center">
                <span className="text-blue-400 font-bold tracking-widest">PLAYER 1</span>
            </div>
        </div>

        {/* Center Control / VS */}
        <div className="flex flex-col items-center justify-center shrink-0 z-20 -my-4 md:my-0">
            <div className="relative">
                <div className={`w-20 h-20 rounded-full bg-slate-800 border-4 border-red-600 flex items-center justify-center shadow-xl ${isBattling ? 'animate-spin' : ''}`}>
                    <span className="text-3xl font-black text-white italic">VS</span>
                </div>
            </div>
            
            <button 
                onClick={startBattle}
                disabled={!leftImage || !rightImage || isBattling}
                className="mt-6 px-8 py-3 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white font-black text-xl italic uppercase skew-x-[-10deg] rounded shadow-[0_0_20px_rgba(220,38,38,0.5)] transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
            >
                {isBattling ? 'FIGHTING...' : 'FIGHT!'}
            </button>
        </div>

        {/* Right Fighter */}
        <div className={`relative flex-1 bg-slate-900 border-2 rounded-2xl overflow-hidden transition-all duration-1000 ${
            winner === 'left' ? 'border-gray-800 grayscale opacity-50 scale-95' : 
            winner === 'right' ? 'border-amber-400 shadow-[0_0_30px_rgba(251,191,36,0.5)] scale-105 z-10' : 
            'border-slate-700 hover:border-slate-500'
        }`}>
            {winner === 'right' && (
                <div className="absolute top-4 right-4 z-20 bg-amber-500 text-black font-bold px-3 py-1 rounded-full flex items-center gap-1 animate-bounce">
                    <Trophy className="w-4 h-4" /> WINNER
                </div>
            )}
             {winner === 'left' && (
                <div className="absolute top-4 right-4 z-20 bg-gray-700 text-gray-400 font-bold px-3 py-1 rounded-full flex items-center gap-1">
                    <Skull className="w-4 h-4" /> DEFEATED
                </div>
            )}

            <div className="h-64 md:h-96 w-full bg-black relative flex items-center justify-center group cursor-pointer">
                {rightImage ? (
                    <img src={rightImage} alt="Fighter 2" className="w-full h-full object-contain" />
                ) : (
                    <div className="text-gray-600 flex flex-col items-center">
                        <Upload className="w-12 h-12 mb-2 opacity-50" />
                        <span>点击上传角色卡 B</span>
                    </div>
                )}
                 <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleImageUpload('right')} 
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    disabled={isBattling}
                />
            </div>
             <div className="p-4 bg-slate-800 text-center">
                <span className="text-red-400 font-bold tracking-widest">PLAYER 2</span>
            </div>
        </div>
      </div>

      {/* Battle Log Console */}
      <div className="mt-8 w-full max-w-4xl mx-auto">
          {error && (
            <div className="mb-4 p-4 bg-red-900/50 border border-red-500 text-red-200 rounded-lg flex items-center gap-2">
                <AlertCircle className="w-5 h-5" /> {error}
            </div>
          )}

          <div className="bg-black/80 rounded-xl border border-slate-700 p-4 shadow-inner relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-6 bg-slate-800 flex items-center px-4 gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="ml-auto text-xs text-gray-500 font-mono">BATTLE_LOG.TXT</span>
              </div>
              
              <div ref={logContainerRef} className="mt-6 h-64 overflow-y-auto font-mono text-sm md:text-base leading-relaxed p-2 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent">
                  {battleLog ? (
                      battleLog.split('\n').map((line, i) => (
                          <div key={i} className={`mb-2 ${
                              line.includes('Player 1') || line.includes('选手A') ? 'text-blue-300' :
                              line.includes('Player 2') || line.includes('选手B') ? 'text-red-300' :
                              line.includes('赢') || line.includes('胜') ? 'text-amber-400 font-bold text-lg border-t border-b border-amber-900 py-2 my-2' :
                              'text-gray-300'
                          }`}>
                              <span className="opacity-30 mr-2">[{String(i+1).padStart(2,'0')}]</span>
                              {line}
                          </div>
                      ))
                  ) : (
                      <div className="text-gray-600 italic text-center mt-20">等待战斗开始...</div>
                  )}
                  {isBattling && (
                      <div className="text-primary animate-pulse mt-2">▋ 正在接收战斗数据...</div>
                  )}
              </div>
          </div>
      </div>
    </div>
  );
};
