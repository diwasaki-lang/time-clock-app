import React, { useState, useCallback, useEffect } from 'react';
import { Clock } from './components/Clock';
import { TimeCard } from './components/TimeCard';
import { TimeLog } from './components/TimeLog';
import { EmployeeList } from './components/EmployeeList';
import { DailyRecord } from './components/DailyRecord';
import { MonthlyAttendanceModal } from './components/MonthlyAttendanceModal';
import { AddEmployeeModal } from './components/AddEmployeeModal';
import { SettingsModal } from './components/SettingsModal';
import type { TimeEntry, Status, TimeLogType, Employee, EmployeeState } from './types';
import { Status as StatusEnum, TimeLogType as TimeLogTypeEnum } from './types';
import { postTimeLog, getScriptUrl } from './services/sheetService';

// Mock data for employees
const initialEmployees: Employee[] = [
  { id: 1, name: '山田 太郎', scheduledStartTime: '09:00', scheduledEndTime: '18:00' },
  { id: 2, name: '佐藤 花子', scheduledStartTime: '09:00', scheduledEndTime: '18:00' },
  { id: 3, name: '鈴木 一郎', scheduledStartTime: '09:00', scheduledEndTime: '18:00' },
  { id: 4, name: '高橋 美咲', scheduledStartTime: '09:00', scheduledEndTime: '18:00' },
];

// Initialize state for each employee
const initialEmployeeStates = initialEmployees.reduce((acc, employee) => {
  acc[employee.id] = {
    status: StatusEnum.CLOCKED_OUT,
    timeEntries: [],
  };
  return acc;
}, {} as Record<number, EmployeeState>);

const CloudStatusIcon: React.FC<{ isConnected: boolean }> = ({ isConnected }) => (
    <div className="relative" title={isConnected ? "Googleスプレッドシート連携済み" : "Googleスプレッドシート未連携"}>
      <svg xmlns="http://www.w3.org/2000/svg" className={`h-8 w-8 transition-colors ${isConnected ? 'text-green-500' : 'text-slate-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
      </svg>
      {isConnected && (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 absolute -bottom-1 -right-1 text-white" viewBox="0 0 20 20" fill="currentColor">
            <circle cx="10" cy="10" r="10" fill="currentColor" className="text-green-500" />
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
      )}
    </div>
);


const App: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [employeeStates, setEmployeeStates] = useState<Record<number, EmployeeState>>(initialEmployeeStates);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number>(employees[0]?.id || 0);
  const [modalEmployee, setModalEmployee] = useState<Employee | null>(null);
  const [isAddEmployeeModalOpen, setIsAddEmployeeModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isSheetConfigured, setIsSheetConfigured] = useState(false);

  useEffect(() => {
    const url = getScriptUrl();
    setIsSheetConfigured(!!url && !url.includes('YOUR_DEPLOYMENT_ID') && url.trim() !== '');
  }, []);

  const handleTimeEvent = useCallback((logType: TimeLogType) => {
    const eventTimestamp = new Date();

    setEmployeeStates(prevStates => {
      const currentEmployeeState = prevStates[selectedEmployeeId];
      if (!currentEmployeeState) return prevStates;

      if (logType === TimeLogTypeEnum.CLOCK_IN) {
        const today = new Date();
        const hasClockedInToday = currentEmployeeState.timeEntries.some(entry => 
          entry.type === TimeLogTypeEnum.CLOCK_IN &&
          entry.timestamp.getFullYear() === today.getFullYear() &&
          entry.timestamp.getMonth() === today.getMonth() &&
          entry.timestamp.getDate() === today.getDate()
        );

        if (hasClockedInToday) {
          alert('本日はすでに出勤打刻済みです。');
          return prevStates;
        }
      }

      const newTimeEntries = [...currentEmployeeState.timeEntries, { type: logType, timestamp: eventTimestamp }];
      
      let newStatus: Status;
      switch (logType) {
        case 'CLOCK_IN':
          newStatus = StatusEnum.WORKING;
          break;
        case 'CLOCK_OUT':
          newStatus = StatusEnum.CLOCKED_OUT;
          break;
        case 'BREAK_START':
          newStatus = StatusEnum.ON_BREAK;
          break;
        case 'BREAK_END':
          newStatus = StatusEnum.WORKING;
          break;
        default:
          newStatus = currentEmployeeState.status;
      }
      
      return {
        ...prevStates,
        [selectedEmployeeId]: {
          status: newStatus,
          timeEntries: newTimeEntries,
        },
      };
    });

    const employee = employees.find(e => e.id === selectedEmployeeId);
    if (employee) {
      postTimeLog({
        employeeId: employee.id,
        employeeName: employee.name,
        logType: logType,
        timestamp: eventTimestamp.toISOString(),
      });
    }
  }, [selectedEmployeeId, employees]);

  const handleShowDetails = (employeeId: number) => {
    const employee = employees.find(e => e.id === employeeId);
    if (employee) {
        setModalEmployee(employee);
    }
  };

  const handleCloseModal = () => {
      setModalEmployee(null);
  };

  const handleAddEmployee = (newEmployeeData: { name: string; scheduledStartTime: string; scheduledEndTime: string }) => {
    setEmployees(prevEmployees => {
      const newId = prevEmployees.length > 0 ? Math.max(...prevEmployees.map(e => e.id)) + 1 : 1;
      const newEmployee: Employee = {
        id: newId,
        ...newEmployeeData,
      };
      
      setEmployeeStates(prevStates => ({
        ...prevStates,
        [newId]: {
          status: StatusEnum.CLOCKED_OUT,
          timeEntries: [],
        },
      }));

      // If this is the first employee, select them
      if (prevEmployees.length === 0) {
        setSelectedEmployeeId(newId);
      }
      
      return [...prevEmployees, newEmployee];
    });
    setIsAddEmployeeModalOpen(false);
  };

  const handleSettingsSave = (url: string) => {
    setIsSheetConfigured(!!url && !url.includes('YOUR_DEPLOYMENT_ID') && url.trim() !== '');
    setIsSettingsModalOpen(false);
  };

  const selectedEmployeeState = employeeStates[selectedEmployeeId] || { status: StatusEnum.CLOCKED_OUT, timeEntries: [] };
  const selectedEmployeeName = employees.find(e => e.id === selectedEmployeeId)?.name || '従業員';

  const today = new Date();
  const hasClockedOutToday = selectedEmployeeState.timeEntries.some(entry => 
    entry.type === TimeLogTypeEnum.CLOCK_OUT &&
    entry.timestamp.getFullYear() === today.getFullYear() &&
    entry.timestamp.getMonth() === today.getMonth() &&
    entry.timestamp.getDate() === today.getDate()
  );

  const employeesWithWorkSummary = employees.map(employee => {
    const state = employeeStates[employee.id];
    let workSummary = '';
    const status = state?.status || StatusEnum.CLOCKED_OUT;

    if (state && state.timeEntries.length > 0) {
      const clockInEntry = state.timeEntries.find(e => e.type === TimeLogTypeEnum.CLOCK_IN);
      const clockOutEntry = [...state.timeEntries].reverse().find(e => e.type === TimeLogTypeEnum.CLOCK_OUT);

      const format = (date: Date) => date.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' });

      if (clockInEntry) {
        workSummary += format(clockInEntry.timestamp);
        if (state.status !== StatusEnum.CLOCKED_OUT) {
           workSummary += ' - ';
        } else if (clockOutEntry) {
          workSummary += ` - ${format(clockOutEntry.timestamp)}`;
        }
      }
    }

    return { ...employee, workSummary, status };
  });

  return (
    <div className="bg-slate-100 min-h-screen flex flex-col items-center justify-center font-sans p-4">
      <header className="text-center mb-8 w-full max-w-7xl mx-auto">
        <div className="flex items-center justify-center gap-3">
            <h1 className="text-4xl font-bold text-slate-800">勤怠打刻システム</h1>
            <CloudStatusIcon isConnected={isSheetConfigured} />
        </div>
        <p className="text-slate-500 mt-2">シンプルでモダンな勤怠管理</p>
      </header>

      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          <EmployeeList
              employees={employeesWithWorkSummary}
              selectedEmployeeId={selectedEmployeeId}
              onSelectEmployee={setSelectedEmployeeId}
              onShowDetails={handleShowDetails}
              onAddEmployee={() => setIsAddEmployeeModalOpen(true)}
              onOpenSettings={() => setIsSettingsModalOpen(true)}
          />
          <DailyRecord entries={selectedEmployeeState.timeEntries} />
        </div>

        {/* Right Column */}
        <main className="lg:col-span-3 bg-white rounded-xl shadow-2xl p-6 md:p-10 space-y-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-700">{selectedEmployeeName}さんのタイムカード</h2>
          </div>
          <Clock />
          <TimeCard 
            status={selectedEmployeeState.status} 
            onTimeEvent={handleTimeEvent}
            hasClockedOutToday={hasClockedOutToday}
          />
          <TimeLog entries={selectedEmployeeState.timeEntries} />
        </main>
      </div>
      
      {modalEmployee && (
        <MonthlyAttendanceModal
            employee={modalEmployee}
            onClose={handleCloseModal}
        />
      )}

      {isAddEmployeeModalOpen && (
        <AddEmployeeModal
          onClose={() => setIsAddEmployeeModalOpen(false)}
          onSave={handleAddEmployee}
        />
      )}

      {isSettingsModalOpen && (
          <SettingsModal 
              onClose={() => setIsSettingsModalOpen(false)}
              onSave={handleSettingsSave}
          />
      )}

      <footer className="text-center mt-8 text-slate-400 text-sm">
        <p>&copy; {new Date().getFullYear()} 勤怠打刻システム. All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default App;
