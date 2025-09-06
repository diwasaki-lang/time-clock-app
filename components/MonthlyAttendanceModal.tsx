import React, { useState, useMemo, useEffect } from 'react';
import type { Employee } from '../types';
import { EditAttendanceModal } from './EditAttendanceModal';

interface MonthlyAttendanceModalProps {
  employee: Employee;
  onClose: () => void;
}

interface AttendanceRecord {
    date: string;
    fullDate: Date;
    clockIn: string;
    clockOut: string;
    breakStart: string;
    breakEnd: string;
    breakTime: string;
    workDuration: string;
}

// Helper function to generate mock data
const generateMockDataForMonth = (year: number, month: number) => { // month is 0-indexed
  const data: AttendanceRecord[] = [];
  const now = new Date();
  
  // The period is from the previous month's 26th to the target month's 25th
  const startDate = new Date(year, month - 1, 26);
  const endDate = new Date(year, month, 25);
  
  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    if (d > now) break; // Don't generate for future dates

    const dayOfWeek = d.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) { // Skip weekends
      continue;
    }
    
    const currentDayYear = d.getFullYear();
    const currentDayMonth = d.getMonth();
    const currentDay = d.getDate();

    const clockInHour = 9 + (Math.random() - 0.5) * 1; // Generates times around 8:30 - 9:30 AM
    const clockInTime = new Date(currentDayYear, currentDayMonth, currentDay, clockInHour, Math.random() * 30);

    const clockOutHour = 18 + (Math.random() - 0.5); // Around 6:00 PM
    const clockOutTime = new Date(currentDayYear, currentDayMonth, currentDay, clockOutHour, Math.random() * 30);
    
    const breakMinutes = 60 + Math.round((Math.random() - 0.5) * 10);

    const breakStartHour = 12 + (Math.random() - 0.5); // Around 12:00 PM
    const breakStartTime = new Date(currentDayYear, currentDayMonth, currentDay, breakStartHour, Math.random() * 30);
    const breakEndTime = new Date(breakStartTime.getTime() + breakMinutes * 60 * 1000);
    
    // NEW LOGIC: Use 9:00 AM as start time if clock-in is earlier
    const nineAM = new Date(currentDayYear, currentDayMonth, currentDay, 9, 0, 0, 0);
    const effectiveStartTime = clockInTime.getTime() < nineAM.getTime() ? nineAM : clockInTime;

    // NEW LOGIC: round break time up to the hour for <1hr, truncate for >1hr
    const breakMillis = breakEndTime.getTime() - breakStartTime.getTime();
    const breakTotalMinutes = breakMillis / (1000 * 60);
    
    let effectiveBreakHours = 0;
    if (breakTotalMinutes > 0 && breakTotalMinutes < 60) {
        effectiveBreakHours = 1;
    } else if (breakTotalMinutes >= 60) {
        effectiveBreakHours = Math.floor(breakTotalMinutes / 60);
    }
    const effectiveBreakMillis = effectiveBreakHours * 1000 * 60 * 60;

    const workMillis = clockOutTime.getTime() > effectiveStartTime.getTime()
      ? clockOutTime.getTime() - effectiveStartTime.getTime() - effectiveBreakMillis
      : 0;
    
    const totalMinutes = Math.max(0, Math.floor(workMillis / (1000 * 60)));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    data.push({
      date: d.toLocaleDateString('ja-JP', { month: '2-digit', day: '2-digit', weekday: 'short' }),
      fullDate: new Date(d),
      clockIn: clockInTime.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
      clockOut: clockOutTime.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
      breakStart: breakStartTime.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
      breakEnd: breakEndTime.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
      breakTime: `${String(effectiveBreakHours).padStart(2, '0')}:00`,
      workDuration: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
    });
  }
  return data;
};

const getInitialDisplayDate = () => {
    const now = new Date();
    const currentDay = now.getDate();
    // If it's after the 25th, show the next month's period
    if (currentDay > 25) {
        return new Date(now.getFullYear(), now.getMonth() + 1, 1);
    }
    return now;
};

export const MonthlyAttendanceModal: React.FC<MonthlyAttendanceModalProps> = ({ employee, onClose }) => {
    const [displayDate, setDisplayDate] = useState(getInitialDisplayDate);
    const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);
    const [editingRecord, setEditingRecord] = useState<{ record: AttendanceRecord; index: number } | null>(null);
    
    useEffect(() => {
        const data = generateMockDataForMonth(displayDate.getFullYear(), displayDate.getMonth());
        setAttendanceData(data);
    }, [displayDate]);

    const handlePrevMonth = () => {
        setDisplayDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setDisplayDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    };
    
    const isNextMonthFuture = () => {
        const nextMonth = new Date(displayDate.getFullYear(), displayDate.getMonth() + 1, 1);
        const initialDisplayDateForNow = getInitialDisplayDate();
        return nextMonth > initialDisplayDateForNow;
    };

    const handleOpenEditModal = (record: AttendanceRecord, index: number) => {
        setEditingRecord({ record, index });
    };

    const handleCloseEditModal = () => {
        setEditingRecord(null);
    };

    const handleSaveRecord = (index: number, updatedData: { clockIn: string; clockOut: string; breakStart: string; breakEnd: string; }) => {
        setAttendanceData(currentData => {
            const newData = [...currentData];
            const recordToUpdate = newData[index];
            const recordDate = recordToUpdate.fullDate;

            const [inHours, inMinutes] = updatedData.clockIn.split(':').map(Number);
            const [outHours, outMinutes] = updatedData.clockOut.split(':').map(Number);
            const [breakStartHours, breakStartMinutes] = updatedData.breakStart.split(':').map(Number);
            const [breakEndHours, breakEndMinutes] = updatedData.breakEnd.split(':').map(Number);
            
            const recordYear = recordDate.getFullYear();
            const recordMonth = recordDate.getMonth();
            const recordDay = recordDate.getDate();

            const clockInDate = new Date(recordYear, recordMonth, recordDay, inHours, inMinutes, 0, 0);
            const clockOutDate = new Date(recordYear, recordMonth, recordDay, outHours, outMinutes, 0, 0);
            const breakStartDate = new Date(recordYear, recordMonth, recordDay, breakStartHours, breakStartMinutes, 0, 0);
            const breakEndDate = new Date(recordYear, recordMonth, recordDay, breakEndHours, breakEndMinutes, 0, 0);

            // NEW LOGIC: Use 9:00 AM as start time if clock-in is earlier
            const nineAM = new Date(recordYear, recordMonth, recordDay, 9, 0, 0, 0);
            const effectiveStartTime = clockInDate.getTime() < nineAM.getTime() ? nineAM : clockInDate;
            
            // NEW LOGIC: round break time up to the hour for <1hr, truncate for >1hr
            const breakMillis = breakEndDate.getTime() > breakStartDate.getTime() ? breakEndDate.getTime() - breakStartDate.getTime() : 0;
            const breakTotalMinutes = breakMillis / (1000 * 60);
            
            let effectiveBreakHours = 0;
            if (breakTotalMinutes > 0 && breakTotalMinutes < 60) {
                effectiveBreakHours = 1;
            } else if (breakTotalMinutes >= 60) {
                effectiveBreakHours = Math.floor(breakTotalMinutes / 60);
            }
            const effectiveBreakMillis = effectiveBreakHours * 1000 * 60 * 60;
            
            const workMillis = clockOutDate.getTime() > effectiveStartTime.getTime() ? clockOutDate.getTime() - effectiveStartTime.getTime() - effectiveBreakMillis : 0;

            // Recalculate breakTime (duration string)
            const newBreakTime = `${String(effectiveBreakHours).padStart(2, '0')}:00`;

            // Recalculate workDuration
            const totalWorkMinutes = Math.max(0, Math.floor(workMillis / (1000 * 60)));
            const workHours = Math.floor(totalWorkMinutes / 60);
            const workMins = totalWorkMinutes % 60;
            const newWorkDuration = `${String(workHours).padStart(2, '0')}:${String(workMins).padStart(2, '0')}`;
            
            newData[index] = { 
                ...recordToUpdate, 
                ...updatedData, 
                breakTime: newBreakTime,
                workDuration: newWorkDuration,
            };

            return newData;
        });
        handleCloseEditModal();
    };


  const monthName = displayDate.toLocaleString('ja-JP', { year: 'numeric', month: 'long' });

  return (
    <>
      <div 
        className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 animate-fade-in"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <style>{`
          @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          .animate-fade-in { animation: fade-in 0.2s ease-out; }
        `}</style>
        <div 
          className="bg-white rounded-xl shadow-2xl p-6 md:p-8 w-full max-w-3xl max-h-[95vh] flex flex-col"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex justify-between items-center border-b-2 border-slate-200 pb-4 mb-4">
            <div>
              <h2 id="modal-title" className="text-2xl font-bold text-slate-800">{employee.name}さん</h2>
              <div className="flex items-center gap-4 mt-2">
                  <button onClick={handlePrevMonth} className="p-1 rounded-full hover:bg-slate-200 transition-colors" aria-label="前の月へ">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                  </button>
                  <span className="text-lg font-semibold text-slate-700 w-32 text-center">{monthName}分</span>
                  <button onClick={handleNextMonth} disabled={isNextMonthFuture()} className="p-1 rounded-full hover:bg-slate-200 transition-colors disabled:opacity-30 disabled:cursor-not-allowed" aria-label="次の月へ">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </button>
              </div>
            </div>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-800 transition-colors self-start" aria-label="閉じる">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div className="overflow-y-auto">
            {attendanceData.length > 0 ? (
              <table className="w-full text-left table-auto">
                <thead className="sticky top-0 bg-slate-100 z-10">
                  <tr>
                    <th className="p-3 font-semibold text-slate-600">日付</th>
                    <th className="p-3 font-semibold text-slate-600">出勤</th>
                    <th className="p-3 font-semibold text-slate-600">退勤</th>
                    <th className="p-3 font-semibold text-slate-600">休憩</th>
                    <th className="p-3 font-semibold text-slate-600">総勤務時間</th>
                    <th className="p-3 font-semibold text-slate-600 text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attendanceData.map((record, index) => (
                    <tr key={index} className="hover:bg-slate-50">
                      <td className="p-3 text-slate-700">{record.date}</td>
                      <td className="p-3 text-slate-700 font-mono">{record.clockIn}</td>
                      <td className="p-3 text-slate-700 font-mono">{record.clockOut}</td>
                      <td className="p-3 text-slate-700 font-mono">{record.breakTime}</td>
                      <td className="p-3 text-slate-700 font-mono font-semibold">{record.workDuration}</td>
                      <td className="p-3 text-right">
                        <button 
                          onClick={() => handleOpenEditModal(record, index)}
                          className="px-3 py-1 bg-slate-200 text-slate-700 text-sm font-semibold rounded hover:bg-slate-300 transition-colors"
                        >
                            修正
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-center text-slate-500 py-8">この期間の勤務記録はまだありません。</p>
            )}
          </div>
        </div>
      </div>
      {editingRecord && (
          <EditAttendanceModal 
              record={editingRecord.record}
              onClose={handleCloseEditModal}
              onSave={(updatedData) => handleSaveRecord(editingRecord.index, updatedData)}
          />
      )}
    </>
  );
};