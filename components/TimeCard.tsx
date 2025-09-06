import React from 'react';
import type { Status, TimeLogType } from '../types';
import { Status as StatusEnum, TimeLogType as TimeLogTypeEnum } from '../types';

interface TimeCardProps {
  status: Status;
  onTimeEvent: (logType: TimeLogType) => void;
  hasClockedOutToday: boolean;
}

const statusConfig = {
  [StatusEnum.WORKING]: { text: '勤務中', color: 'bg-green-500' },
  [StatusEnum.ON_BREAK]: { text: '休憩中', color: 'bg-yellow-500' },
  [StatusEnum.CLOCKED_OUT]: { text: '退勤済', color: 'bg-slate-500' },
};

const iconClock = <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const iconCoffee = <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const iconLogin = <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" /></svg>;
const iconLogout = <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>;
const iconPlay = <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8.118v3.764a1 1 0 001.555.832l3.197-1.882a1 1 0 000-1.664l-3.197-1.882z" clipRule="evenodd" /></svg>;
const iconPause = <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" /></svg>;


export const TimeCard: React.FC<TimeCardProps> = ({ status, onTimeEvent, hasClockedOutToday }) => {
  const { text, color } = statusConfig[status];

  return (
    <div className="text-center">
      <div className="mb-6">
        <span className={`px-6 py-3 text-xl font-bold text-white rounded-full inline-block shadow-lg ${color}`}>
          {text}
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {status === StatusEnum.CLOCKED_OUT && !hasClockedOutToday && (
          <button
            onClick={() => onTimeEvent(TimeLogTypeEnum.CLOCK_IN)}
            className="col-span-1 md:col-span-2 flex items-center justify-center w-full bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-4 rounded-lg text-lg shadow-md hover:shadow-lg transition-all transform hover:scale-105"
          >
            {iconLogin}
            出勤
          </button>
        )}

        {status === StatusEnum.CLOCKED_OUT && hasClockedOutToday && (
          <div className="col-span-1 md:col-span-2 flex items-center justify-center w-full bg-slate-50 text-slate-500 font-semibold py-4 px-4 rounded-lg text-lg border">
            本日の勤務は終了しました。
          </div>
        )}

        {status === StatusEnum.WORKING && (
          <>
            <button
              onClick={() => onTimeEvent(TimeLogTypeEnum.BREAK_START)}
              className="flex items-center justify-center bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-4 px-4 rounded-lg text-lg shadow-md hover:shadow-lg transition-all transform hover:scale-105"
            >
              {iconPause}
              休憩開始
            </button>
            <button
              onClick={() => onTimeEvent(TimeLogTypeEnum.CLOCK_OUT)}
              className="flex items-center justify-center bg-red-500 hover:bg-red-600 text-white font-bold py-4 px-4 rounded-lg text-lg shadow-md hover:shadow-lg transition-all transform hover:scale-105"
            >
              {iconLogout}
              退勤
            </button>
          </>
        )}
        
        {status === StatusEnum.ON_BREAK && (
            <button
              onClick={() => onTimeEvent(TimeLogTypeEnum.BREAK_END)}
              className="col-span-1 md:col-span-2 flex items-center justify-center w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-4 px-4 rounded-lg text-lg shadow-md hover:shadow-lg transition-all transform hover:scale-105"
            >
              {iconPlay}
              休憩終了
            </button>
        )}
      </div>
    </div>
  );
};