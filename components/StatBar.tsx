import React from 'react';

interface StatBarProps {
  label: string;
  value: number;
  colorClass: string;
  delay: number;
}

export const StatBar: React.FC<StatBarProps> = ({ label, value, colorClass, delay }) => {
  const [width, setWidth] = React.useState(0);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setWidth(value);
    }, delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return (
    <div className="mb-3">
      <div className="flex justify-between text-xs uppercase tracking-wider text-gray-400 mb-1">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-1000 ease-out ${colorClass}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
};