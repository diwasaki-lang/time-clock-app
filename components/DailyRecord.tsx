
import React from 'react';
import type { TimeEntry } from '../types';
import { TimeLogType } from '../types';

interface DailyRecordProps {
  entries: TimeEntry[];
}

const formatTime = (date: Date | undefined): string => {
    if (!date) return '-:--';
    return date.toLocaleTimeString('ja-JP', {
        hour: '2-digit',
        minute: '2-digit',
    });
};

const RecordItem: React.FC<{ label: string; time: string }> = ({ label, time }) => (
    <div className="flex justify-between items-center py-3 border-b border-slate-200 last:border-b-0">
        <span className="text-slate-600 font-semibold">{label}</span>
        <span className="font-mono text-lg text-slate-800">{time}</span>
    </div>
);

export const DailyRecord: React.FC<DailyRecordProps> = ({ entries }) => {
    const clockIn = entries.find(e => e.type === TimeLogType.CLOCK_IN)?.timestamp;
    const breakStart = [...entries].reverse().find(e => e.type === TimeLogType.BREAK_START)?.timestamp;
    const breakEnd = [...entries].reverse().find(e => e.type === TimeLogType.BREAK_END)?.timestamp;
    const clockOut = [...entries].reverse().find(e => e.type === TimeLogType.CLOCK_OUT)?.timestamp;

    return (
        <div className="bg-white rounded-xl shadow-2xl p-6 h-full">
            <h2 className="text-2xl font-bold text-slate-700 mb-4 border-b-2 border-slate-200 pb-2">本日の詳細</h2>
            <div className="space-y-2">
                <RecordItem label="出勤" time={formatTime(clockIn)} />
                <RecordItem label="休憩入" time={formatTime(breakStart)} />
                <RecordItem label="休憩出" time={formatTime(breakEnd)} />
                <RecordItem label="退勤" time={formatTime(clockOut)} />
            </div>
        </div>
    );
};
