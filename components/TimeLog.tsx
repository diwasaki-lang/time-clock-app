
import React from 'react';
import type { TimeEntry } from '../types';
import { TimeLogType } from '../types';


interface TimeLogProps {
  entries: TimeEntry[];
}

const logTypeConfig = {
  [TimeLogType.CLOCK_IN]: { text: '出勤', color: 'text-green-600', icon: '☀️' },
  [TimeLogType.CLOCK_OUT]: { text: '退勤', color: 'text-red-600', icon: '🌙' },
  [TimeLogType.BREAK_START]: { text: '休憩開始', color: 'text-yellow-600', icon: '⏸️' },
  [TimeLogType.BREAK_END]: { text: '休憩終了', color: 'text-blue-600', icon: '▶️' },
};

export const TimeLog: React.FC<TimeLogProps> = ({ entries }) => {
  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-700 mb-4 border-b-2 border-slate-200 pb-2">本日の記録</h2>
      <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
        {entries.length === 0 ? (
          <p className="text-slate-500 text-center py-4">まだ記録がありません。</p>
        ) : (
          [...entries].reverse().map((entry, index) => {
            const config = logTypeConfig[entry.type];
            return (
              <div
                key={index}
                className="flex items-center justify-between bg-slate-50 rounded-lg p-4 shadow-sm"
              >
                <div className="flex items-center">
                    <span className="text-2xl mr-4">{config.icon}</span>
                    <div>
                        <p className={`font-semibold text-lg ${config.color}`}>{config.text}</p>
                    </div>
                </div>
                <p className="font-mono text-slate-600 text-lg">
                  {entry.timestamp.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
