export type TimingType = 'fixed' | 'flexible' | 'relative';
export type Priority = 'must' | 'should' | 'optional';
export type DisruptionType = 'delay' | 'extend' | 'cancel' | 'add';

export interface Task {
  id: string;
  title: string;
  duration: number;           // minutes
  type: TimingType;
  priority: Priority;
  fixedStart?: number;        // epoch ms (for fixed tasks)
  fixedEnd?: number;          // epoch ms (for fixed tasks with end time)
  relativeTo?: string;        // task ID (for relative tasks)
  relativePosition?: 'after' | 'before';
  deadline?: number;          // epoch ms
  elasticity: number;         // 0.0 (rigid) → 1.0 (fully flexible)
  completed: boolean;
  scheduledStart?: number;    // assigned by engine
  scheduledEnd?: number;      // assigned by engine
}

export interface DayState {
  date: string;               // YYYY-MM-DD
  tasks: Task[];
  bufferMinutes: number;      // reality buffer between tasks, default 10
  dayStart: number;           // epoch ms, e.g. 6 AM today
  dayEnd: number;             // epoch ms, e.g. 11 PM today
}

export interface ScheduleSlot {
  task: Task;
  start: number;              // epoch ms
  end: number;                // epoch ms
  isBuffer: boolean;
  explanation?: string;
}

export interface Disruption {
  type: DisruptionType;
  taskId: string;
  delayMinutes?: number;      // for 'delay'
  extraMinutes?: number;      // for 'extend'
  newTask?: Task;             // for 'add'
}

export interface RescheduleResult {
  slots: ScheduleSlot[];
  explanations: string[];
  droppedTasks: Task[];       // tasks moved to tomorrow
  recoveryMode: boolean;
}

/**
 * Creates a Task with an auto-generated ID and sensible defaults.
 */
export function createTask(partial: Partial<Task>): Task {
  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    title: 'Untitled Task',
    duration: 30,
    type: 'flexible',
    priority: 'should',
    elasticity: 0.5,
    completed: false,
    ...partial
  };
}

/**
 * Creates a default DayState for today (6 AM to 11 PM with a 10 min buffer).
 */
export function createDayState(tasks: Task[] = []): DayState {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const dateStr = `${yyyy}-${mm}-${dd}`;
  
  const start = new Date(`${dateStr}T06:00:00`).getTime();
  const end = new Date(`${dateStr}T23:00:00`).getTime();
  
  return {
    date: dateStr,
    tasks,
    bufferMinutes: 10,
    dayStart: start,
    dayEnd: end
  };
}
