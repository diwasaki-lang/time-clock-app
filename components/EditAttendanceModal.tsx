import React, { useState, useEffect } from 'react';

interface AttendanceRecord {
    date: string;
    clockIn: string;
    clockOut: string;
    breakStart?: string;
    breakEnd?: string;
}

interface EditAttendanceModalProps {
  record: AttendanceRecord;
  onClose: () => void;
  onSave: (updatedData: { clockIn: string; clockOut: string; breakStart: string; breakEnd: string; }) => void;
}

export const EditAttendanceModal: React.FC<EditAttendanceModalProps> = ({ record, onClose, onSave }) => {
  const [clockIn, setClockIn] = useState('');
  const [clockOut, setClockOut] = useState('');
  const [breakStart, setBreakStart] = useState('');
  const [breakEnd, setBreakEnd] = useState('');

  useEffect(() => {
    if (record) {
      setClockIn(record.clockIn);
      setClockOut(record.clockOut);
      setBreakStart(record.breakStart || '');
      setBreakEnd(record.breakEnd || '');
    }
  }, [record]);

  const handleSave = () => {
    onSave({ clockIn, clockOut, breakStart, breakEnd });
  };

  if (!record) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[60] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div 
        className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm"
        onClick={e => e.stopPropagation()}
      >
        <div className="border-b border-slate-200 pb-3 mb-5">
          <h2 className="text-xl font-bold text-slate-800">打刻修正</h2>
          <p className="text-slate-500 mt-1">{record.date}の記録</p>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
          <div className="space-y-4">
            <div>
              <label htmlFor="edit-clock-in" className="block text-sm font-medium text-slate-700 mb-1">出勤時刻</label>
              <input
                type="time"
                id="edit-clock-in"
                value={clockIn}
                onChange={(e) => setClockIn(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            <div>
              <label htmlFor="edit-break-start" className="block text-sm font-medium text-slate-700 mb-1">休憩入時刻</label>
              <input
                type="time"
                id="edit-break-start"
                value={breakStart}
                onChange={(e) => setBreakStart(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label htmlFor="edit-break-end" className="block text-sm font-medium text-slate-700 mb-1">休憩出時刻</label>
              <input
                type="time"
                id="edit-break-end"
                value={breakEnd}
                onChange={(e) => setBreakEnd(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label htmlFor="edit-clock-out" className="block text-sm font-medium text-slate-700 mb-1">退勤時刻</label>
              <input
                type="time"
                id="edit-clock-out"
                value={clockOut}
                onChange={(e) => setClockOut(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
          </div>
          
          <div className="mt-6 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300 transition"
            >
              キャンセル
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition"
            >
              保存
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};