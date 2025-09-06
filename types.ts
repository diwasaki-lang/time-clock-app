export enum Status {
  CLOCKED_OUT = 'CLOCKED_OUT',
  WORKING = 'WORKING',
  ON_BREAK = 'ON_BREAK'
}

export enum TimeLogType {
    CLOCK_IN = 'CLOCK_IN',
    CLOCK_OUT = 'CLOCK_OUT',
    BREAK_START = 'BREAK_START',
    BREAK_END = 'BREAK_END'
}

export interface TimeEntry {
  type: TimeLogType;
  timestamp: Date;
}

export interface Employee {
  id: number;
  name: string;
  workSummary?: string;
  status?: Status;
  scheduledStartTime?: string;
  scheduledEndTime?: string;
}

export interface EmployeeState {
  status: Status;
  timeEntries: TimeEntry[];
}