
import React from 'react';
import { CharacterStats } from '../types';

interface RadarChartProps {
  stats: CharacterStats;
  size?: number;
  color?: string;
}

export const RadarChart: React.FC<RadarChartProps> = ({ stats, size = 200, color = '#a855f7' }) => {
  const center = size / 2;
  const radius = (size / 2) - 30; 
  const ticks = [33, 66, 100];
  
  const keys: (keyof CharacterStats)[] = ['strength', 'intelligence', 'creativity', 'charisma', 'luck'];
  const labels = ['力量', '智力', '创造', '魅力', '幸运'];

  // Helper to calculate point coordinates
  const getPoint = (value: number, index: number, total: number) => {
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
    const r = (value / 100) * radius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle)
    };
  };

  // Generate polygon points string
  const pointsString = keys.map((key, i) => {
    const { x, y } = getPoint(stats[key], i, keys.length);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="relative flex justify-center items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="overflow-visible">
        <defs>
            <radialGradient id="radarGradient" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                <stop offset="0%" stopColor={color} stopOpacity="0.6" />
                <stop offset="100%" stopColor={color} stopOpacity="0.1" />
            </radialGradient>
        </defs>

        {/* Background Grids (Pentagons) */}
        {ticks.map((tick) => {
          const tickPoints = keys.map((_, i) => {
            const { x, y } = getPoint(tick, i, keys.length);
            return `${x},${y}`;
          }).join(' ');
          return (
            <polygon
              key={tick}
              points={tickPoints}
              fill="transparent"
              stroke="#475569"
              strokeWidth="1"
              className="opacity-40"
            />
          );
        })}

        {/* Axis Lines */}
        {keys.map((_, i) => {
          const { x, y } = getPoint(100, i, keys.length);
          return (
            <line
              key={i}
              x1={center}
              y1={center}
              x2={x}
              y2={y}
              stroke="#475569"
              strokeWidth="1"
              strokeDasharray="4 2"
              className="opacity-40"
            />
          );
        })}

        {/* The Actual Data Polygon */}
        <polygon
          points={pointsString}
          fill="url(#radarGradient)"
          stroke={color}
          strokeWidth="2"
          className="drop-shadow-[0_0_10px_rgba(168,85,247,0.8)] filter"
        />

        {/* Dots at vertices */}
        {keys.map((key, i) => {
           const { x, y } = getPoint(stats[key], i, keys.length);
           return (
             <circle key={i} cx={x} cy={y} r="3" fill="white" />
           )
        })}

        {/* Labels */}
        {keys.map((_, i) => {
          const { x, y } = getPoint(125, i, keys.length); 
          return (
            <text
              key={i}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#cbd5e1"
              fontSize="11"
              fontWeight="bold"
              className="tracking-widest"
              style={{ textShadow: '0 0 5px rgba(0,0,0,0.8)' }}
            >
              {labels[i]}
            </text>
          );
        })}
      </svg>
    </div>
  );
};
