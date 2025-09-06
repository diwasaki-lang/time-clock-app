import React from 'react';
import type { Employee } from '../types';
import { Status } from '../types';

interface EmployeeListProps {
  employees: Employee[];
  selectedEmployeeId: number;
  onSelectEmployee: (id: number) => void;
  onShowDetails: (id: number) => void;
  onAddEmployee: () => void;
  onOpenSettings: () => void;
}

const statusConfig = {
  [Status.WORKING]: { text: '勤務中', color: 'bg-green-100 text-green-800' },
  [Status.ON_BREAK]: { text: '休憩中', color: 'bg-yellow-100 text-yellow-800' },
  [Status.CLOCKED_OUT]: { text: '退勤済', color: 'bg-slate-100 text-slate-800' },
};


const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3 text-slate-500 group-hover:text-slate-700 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);

const GearIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.532 1.532 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.532 1.532 0 01-.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
    </svg>
);


export const EmployeeList: React.FC<EmployeeListProps> = ({ employees, selectedEmployeeId, onSelectEmployee, onShowDetails, onAddEmployee, onOpenSettings }) => {
  return (
    <div className="bg-white rounded-xl shadow-2xl p-6">
      <div className="flex justify-between items-center mb-4 border-b-2 border-slate-200 pb-2">
        <h2 className="text-2xl font-bold text-slate-700">従業員一覧</h2>
        <div className="flex items-center gap-2">
            <button
                onClick={onAddEmployee}
                className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg text-sm shadow-md hover:shadow-lg transition-all"
                aria-label="従業員を登録する"
            >
                登録
            </button>
            <button
                onClick={onOpenSettings}
                className="p-2 rounded-lg text-slate-600 bg-slate-100 hover:bg-slate-200 hover:text-slate-800 transition-all shadow-md hover:shadow-lg"
                aria-label="設定を開く"
            >
                <GearIcon />
            </button>
        </div>
      </div>
      <ul className="space-y-2">
        {employees.map((employee) => {
          const isSelected = employee.id === selectedEmployeeId;
          return (
            <li key={employee.id}
                className={`w-full text-left flex items-center justify-between p-3 rounded-lg transition-all group ${
                  isSelected
                    ? 'bg-blue-500 text-white shadow-md'
                    : 'bg-white hover:bg-slate-100'
                }`}
            >
              <div
                onClick={() => onSelectEmployee(employee.id)}
                className="flex items-center flex-grow cursor-pointer min-w-0"
                role="button"
                tabIndex={0}
                onKeyPress={(e) => e.key === 'Enter' && onSelectEmployee(employee.id)}
                aria-label={`${employee.name}を選択`}
              >
                  <UserIcon />
                  <span className={`font-semibold truncate ${isSelected ? 'text-white' : 'text-slate-800'}`}>
                      {employee.name}
                  </span>
                  {employee.status && (
                      <span className={`ml-2 px-2 py-1 text-xs font-semibold rounded-full flex-shrink-0 ${
                          isSelected ? 'bg-white/30 text-white' : statusConfig[employee.status].color
                      }`}>
                          {statusConfig[employee.status].text}
                      </span>
                  )}
              </div>
              <div className="flex items-center flex-shrink-0 ml-2">
                {employee.workSummary && (
                    <span className={`hidden sm:inline text-sm font-mono mr-4 ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                        {employee.workSummary}
                    </span>
                )}
                <button
                  onClick={() => onShowDetails(employee.id)}
                  className={`px-3 py-1 text-sm font-semibold rounded transition-colors z-10 relative ${
                    isSelected
                      ? 'bg-white/20 hover:bg-white/40 text-white'
                      : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                  }`}
                  aria-label={`${employee.name}の勤怠詳細`}
                >
                    詳細
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
