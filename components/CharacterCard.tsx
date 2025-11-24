
import React, { useRef, useState } from 'react';
import { GeneratedCharacter } from '../types';
import { RadarChart } from './RadarChart';
import { Download, RotateCcw, Edit3, Sword, Globe2, AlertTriangle } from 'lucide-react';

interface CharacterCardProps {
  data: GeneratedCharacter;
  onReset: () => void;
  onRefine: (instructions: string) => void;
  isRefining: boolean;
}

export const CharacterCard: React.FC<CharacterCardProps> = ({ data, onReset, onRefine, isRefining }) => {
  const { name, title, world, backstory, stats, skills, imageUrl } = data;
  const [showRefineInput, setShowRefineInput] = useState(false);
  const [refineText, setRefineText] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isGeneratingCard, setIsGeneratingCard] = useState(false);

  // --- Canvas Generation Logic (Fixed Layout) ---
  const handleSaveCard = async () => {
    if (!imageUrl || !canvasRef.current) return;
    setIsGeneratingCard(true);

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Canvas Setup (1500x844 - High Res)
    const width = 1500; 
    const height = 844;
    canvas.width = width;
    canvas.height = height;

    // --- LAYOUT CONSTANTS ---
    const splitX = 580; // The vertical line dividing Image and Text
    const contentWidth = width - splitX;
    const padding = 60;
    const textStartX = splitX + padding;
    const textSafeWidth = width - textStartX - padding;

    // 2. Draw Solid Text Background (Right Side)
    // We draw this FIRST to ensure it covers anything underneath
    ctx.fillStyle = '#0f172a'; // Solid Dark Slate (No transparency)
    ctx.fillRect(splitX, 0, contentWidth, height);

    // Add subtle grid pattern to text area
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.1;
    ctx.beginPath();
    for(let i=splitX; i<width; i+=60) { ctx.moveTo(i,0); ctx.lineTo(i,height); }
    for(let i=0; i<height; i+=60) { ctx.moveTo(splitX,i); ctx.lineTo(width,i); }
    ctx.stroke();
    ctx.globalAlpha = 1.0;

    // 3. Draw Image (Left Side)
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageUrl;
    await new Promise((resolve) => {
      img.onload = resolve;
      img.onerror = resolve;
    });

    ctx.save();
    // Strictly clip to the left side
    ctx.beginPath();
    ctx.rect(0, 0, splitX, height);
    ctx.clip();
    
    // Draw Image (Cover Mode)
    const scale = Math.max(splitX / img.width, height / img.height);
    const x = (splitX - img.width * scale) / 2;
    const y = (height - img.height * scale) / 2;
    ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
    ctx.restore();

    // Draw Divider Line
    ctx.beginPath();
    ctx.moveTo(splitX, 0);
    ctx.lineTo(splitX, height);
    ctx.strokeStyle = '#a855f7'; // Purple divider
    ctx.lineWidth = 8;
    ctx.stroke();

    // 4. TEXT CONTENT (Right Side)

    // --- HEADER ---
    // Title
    ctx.fillStyle = '#c084fc'; // Light Purple
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(title.toUpperCase(), textStartX, 80);

    // Name
    ctx.fillStyle = '#ffffff';
    let nameSize = 72;
    if (name.length > 6) nameSize = 56;
    if (name.length > 10) nameSize = 48;
    ctx.font = `bold ${nameSize}px sans-serif`;
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 4;
    ctx.fillText(name, textStartX, 150);
    ctx.shadowBlur = 0;

    // --- STATS ROW ---
    const statsY = 220;
    
    // World Info
    ctx.fillStyle = '#94a3b8'; // Gray Label
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText("当前世界线 / WORLD SYSTEM", textStartX, statsY);
    
    ctx.fillStyle = '#e2e8f0'; // White Text
    ctx.font = '20px sans-serif';
    wrapText(ctx, world || "未知领域", textStartX, statsY + 35, textSafeWidth, 30, 2);

    // --- MIDDLE SECTION: Radar & Skills ---
    const midY = 340;
    
    // Radar Chart (Left half of text area)
    const radarCenterX = textStartX + 80;
    const radarCenterY = midY + 100;
    drawRadarOnCanvas(ctx, stats, radarCenterX, radarCenterY, 80);

    // Skills List (Right half of text area)
    const skillsX = textStartX + 220;
    const skillsWidth = width - skillsX - padding;
    
    ctx.fillStyle = '#a855f7';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText("战斗技能 / COMBAT SKILLS", skillsX, midY + 10);

    skills.forEach((skill, i) => {
        const rowY = midY + 50 + (i * 50);
        
        // Skill Box Background
        ctx.fillStyle = 'rgba(30, 41, 59, 0.5)';
        ctx.fillRect(skillsX, rowY - 30, skillsWidth, 40);
        ctx.strokeStyle = 'rgba(71, 85, 105, 0.5)';
        ctx.strokeRect(skillsX, rowY - 30, skillsWidth, 40);

        // Skill Name
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(skill.name, skillsX + 15, rowY - 4);

        // Power Value
        ctx.fillStyle = '#fbbf24'; // Amber color for power
        ctx.font = 'bold 20px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`ATK ${skill.power}`, skillsX + skillsWidth - 15, rowY - 4);
    });

    // --- FOOTER SECTION: Story ---
    const storyY = 660;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#a855f7';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText("背景故事 / STORY", textStartX, storyY);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '18px sans-serif';
    // Allow up to 4 lines of text
    wrapText(ctx, backstory, textStartX, storyY + 35, textSafeWidth, 30, 4);

    // Branding Footer
    ctx.fillStyle = '#475569';
    ctx.font = 'italic 14px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText("Generated by MindFlow World (脑洞世界)", width - 30, height - 20);

    // Trigger Download
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `脑洞世界_${name}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setIsGeneratingCard(false);
  };

  // Helper: Draw Radar on Canvas
  const drawRadarOnCanvas = (ctx: CanvasRenderingContext2D, stats: any, cx: number, cy: number, r: number) => {
    const keys = ['strength', 'intelligence', 'creativity', 'charisma', 'luck'];
    const labels = ['力量', '智力', '创造', '魅力', '幸运'];
    const total = 5;

    // Web
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.5;
    for (let level = 1; level <= 4; level++) {
        ctx.beginPath();
        for (let i = 0; i < total; i++) {
            const angle = (Math.PI * 2 * i) / total - Math.PI / 2;
            const rad = (r / 4) * level;
            ctx[i===0?'moveTo':'lineTo'](cx + rad * Math.cos(angle), cy + rad * Math.sin(angle));
        }
        ctx.closePath();
        ctx.stroke();
    }
    ctx.globalAlpha = 1.0;

    // Data Poly
    ctx.fillStyle = 'rgba(168, 85, 247, 0.5)';
    ctx.strokeStyle = '#d8b4fe';
    ctx.lineWidth = 2;
    ctx.beginPath();
    keys.forEach((key, i) => {
        const val = stats[key] || 0;
        const angle = (Math.PI * 2 * i) / total - Math.PI / 2;
        const rad = (r * (val / 100));
        ctx[i===0?'moveTo':'lineTo'](cx + rad * Math.cos(angle), cy + rad * Math.sin(angle));
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Labels
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    labels.forEach((label, i) => {
        const angle = (Math.PI * 2 * i) / total - Math.PI / 2;
        const rad = r + 20;
        ctx.fillText(label, cx + rad * Math.cos(angle), cy + rad * Math.sin(angle));
    });
  };

  // Helper: Text Wrapping
  const wrapText = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines: number) => {
    let words = text.split(''); // Split by char for Chinese
    let line = '';
    let currentY = y;
    let count = 1;

    for(let n = 0; n < words.length; n++) {
      let testLine = line + words[n];
      let metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        ctx.fillText(line, x, currentY);
        line = words[n];
        currentY += lineHeight;
        count++;
        if (count > maxLines) { 
            line = line.substring(0, line.length - 1) + "..."; 
            break; 
        }
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, currentY);
  };

  const handleSubmitRefine = () => {
    if (refineText.trim()) {
        onRefine(refineText);
        setShowRefineInput(false);
        setRefineText('');
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto pb-10 relative">
      <canvas ref={canvasRef} className="hidden" />

      {/* Main Card Container - Horizontal Layout */}
      <div className="bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-700 relative flex flex-col md:flex-row min-h-[500px]">
        
        {/* Refine Overlay */}
        {showRefineInput && (
            <div className="absolute inset-0 z-20 bg-black/90 p-6 flex flex-col justify-center items-center animate-fade-in">
                <h3 className="text-white font-bold text-xl mb-4">注入新的设定 (Refine)</h3>
                <textarea 
                    value={refineText}
                    onChange={(e) => setRefineText(e.target.value)}
                    placeholder="例如：战斗力再强一点，把头发改成银色..."
                    className="w-full max-w-lg h-32 bg-gray-800 border border-gray-600 rounded-xl p-3 text-white mb-4 focus:ring-2 focus:ring-primary outline-none"
                />
                <div className="flex gap-3 w-full max-w-lg">
                    <button onClick={() => setShowRefineInput(false)} className="flex-1 py-3 bg-gray-700 rounded-xl text-white">取消</button>
                    <button onClick={handleSubmitRefine} className="flex-1 py-3 bg-primary rounded-xl text-white font-bold">确定修改</button>
                </div>
            </div>
        )}

        {/* Left Side: Image */}
        <div className="relative w-full md:w-5/12 h-96 md:h-auto bg-black group overflow-hidden shrink-0">
          {imageUrl ? (
            <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gray-900 flex flex-col items-center justify-center p-6 text-center border-r border-slate-800">
               <AlertTriangle className="w-12 h-12 text-yellow-500 mb-2 opacity-80" />
               <p className="text-gray-400 text-sm">图像生成暂不可用</p>
               <p className="text-gray-600 text-xs mt-1">(但角色数据已成功生成)</p>
            </div>
          )}
          {/* Slanted overlay for desktop */}
          <div className="hidden md:block absolute top-0 right-0 bottom-0 w-16 bg-gradient-to-l from-slate-900 to-transparent z-10"></div>
        </div>

        {/* Right Side: Content */}
        <div className="relative w-full md:w-7/12 p-6 md:p-8 flex flex-col">
            
            {/* Header */}
            <div className="mb-6">
                <p className="text-secondary font-bold tracking-wider text-sm uppercase mb-1">{title}</p>
                <h2 className="text-4xl font-bold text-white shadow-black drop-shadow-md">{name}</h2>
            </div>

            {/* Stats Block (Radar + World Info) */}
            <div className="flex flex-col sm:flex-row gap-6 mb-6">
                
                {/* Left: Radar Chart Box */}
                <div className="flex-shrink-0 bg-slate-800/50 rounded-2xl p-4 border border-slate-700 flex flex-col items-center justify-center relative overflow-hidden">
                    {/* Glow Effect */}
                    <div className="absolute inset-0 bg-purple-500/10 blur-xl"></div>
                    <RadarChart stats={stats} size={160} color="#a855f7" />
                </div>

                {/* Right: World Info Box */}
                <div className="flex-1 flex flex-col justify-center bg-slate-800/30 rounded-2xl p-4 border border-slate-700/50">
                    <div className="flex items-center gap-2 mb-2">
                        <Globe2 className="w-4 h-4 text-blue-400" />
                        <h3 className="text-xs font-bold text-gray-400 uppercase">当前世界线 / WORLD SYSTEM</h3>
                    </div>
                    <p className="text-gray-200 text-sm leading-relaxed font-medium">
                        {world || "未知的异世界区域..."}
                    </p>
                    <div className="mt-auto pt-2">
                       <div className="h-1 w-full bg-gray-700 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-500/50 w-2/3"></div>
                       </div>
                       <p className="text-[10px] text-gray-500 mt-1 text-right">SYNC RATE: 98%</p>
                    </div>
                </div>
            </div>

            {/* Skills List */}
            <div className="mb-6 space-y-3">
                <h3 className="text-gray-400 text-xs font-bold uppercase border-b border-gray-700 pb-1">战斗技能 / Battle Skills</h3>
                {skills.map((skill, idx) => (
                    <div key={idx} className="group relative bg-slate-800 hover:bg-slate-700 transition-colors rounded-lg p-3 border border-slate-700 flex justify-between items-center">
                        <div>
                            <div className="text-blue-200 font-bold text-sm">{skill.name}</div>
                            {skill.description && <div className="text-xs text-gray-500 mt-0.5 line-clamp-1">{skill.description}</div>}
                        </div>
                        <div className="flex items-center gap-1 text-amber-400 font-mono font-bold text-sm">
                            <Sword className="w-3 h-3" />
                            <span>{skill.power}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Backstory - Fixed Height Scrollable */}
            <div className="mb-6 flex-grow">
                 <h3 className="text-gray-400 text-xs font-bold uppercase mb-2">背景故事</h3>
                 <div className="h-28 overflow-y-auto bg-slate-800/30 p-3 rounded-lg border border-slate-700/30 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent">
                     <p className="text-gray-300 text-sm leading-relaxed text-justify font-light">
                         {backstory}
                     </p>
                 </div>
            </div>

            {/* Action Buttons Row */}
            <div className="flex gap-3 mt-auto pt-2">
                <button 
                  onClick={onReset}
                  disabled={isRefining}
                  className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-gray-400 border border-slate-700 transition-colors"
                  title="重置"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>

                <button 
                  onClick={() => setShowRefineInput(true)}
                  disabled={isRefining}
                  className="flex-1 py-3 rounded-xl bg-indigo-900/40 hover:bg-indigo-900/60 text-indigo-300 border border-indigo-800 transition-colors flex items-center justify-center gap-2 font-bold"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>修改设定</span>
                </button>

                <button 
                  onClick={handleSaveCard}
                  disabled={isGeneratingCard || !imageUrl || isRefining}
                  className="flex-[2] py-3 rounded-xl bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-white font-bold shadow-lg shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                   {isGeneratingCard ? <span className="animate-spin">⌛</span> : <Download className="w-5 h-5" />}
                   <span>保存横版卡片</span>
                </button>
            </div>
        </div>
      </div>

      {isRefining && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm rounded-3xl">
             <div className="bg-black px-6 py-4 rounded-full flex items-center gap-3 border border-primary shadow-[0_0_20px_rgba(99,102,241,0.5)]">
                <div className="w-2 h-2 bg-primary rounded-full animate-ping" />
                <span className="text-white font-bold">正在重构世界线 (Refining)...</span>
             </div>
          </div>
      )}
    </div>
  );
};
