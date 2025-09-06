
import React, { useState, useEffect } from 'react';

export const Clock: React.FC = () => {
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => setDate(new Date()), 1000);
    return () => clearInterval(timerId);
  }, []);

  const formatDate = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dayOfWeek = ['日', '月', '火', '水', '木', '金', '土'][d.getDay()];
    return `${year}年${month}月${day}日 (${dayOfWeek})`;
  };

  const formatTime = (d: Date) => {
    return d.toLocaleTimeString('ja-JP', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  };

  return (
    <div className="bg-slate-800 text-white rounded-lg p-6 text-center shadow-inner">
      <p className="text-xl font-medium text-slate-300">{formatDate(date)}</p>
      <p className="text-6xl font-bold tracking-wider font-mono mt-2">{formatTime(date)}</p>
    </div>
  );
};
