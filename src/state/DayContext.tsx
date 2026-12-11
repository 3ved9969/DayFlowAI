import React, { createContext, useState, ReactNode } from 'react';
import { Task, DayState, ScheduleSlot, Disruption, createDayState } from '../engine/Task';
import { parseInput } from '../engine/TaskParser';
import { generateSchedule } from '../engine/Scheduler';
import { reschedule } from '../engine/Rescheduler';

interface DayContextType {
  dayState: DayState;
  schedule: ScheduleSlot[];
  explanations: string[];
  droppedTasks: Task[];
  recoveryMode: boolean;
  addTasksFromText: (text: string) => void;
  applyDisruption: (disruption: Disruption) => void;
  markComplete: (taskId: string) => void;
  resetDay: () => void;
}

export const DayContext = createContext<DayContextType | undefined>(undefined);

export const DayProvider = ({ children }: { children: ReactNode }) => {
  const [dayState, setDayState] = useState<DayState>(createDayState());
  const [schedule, setSchedule] = useState<ScheduleSlot[]>([]);
  const [explanations, setExplanations] = useState<string[]>([]);
  const [droppedTasks, setDroppedTasks] = useState<Task[]>([]);
  const [recoveryMode, setRecoveryMode] = useState<boolean>(false);

  const addTasksFromText = (text: string) => {
    const newTasks = parseInput(text, dayState);
    const updatedState = {
      ...dayState,
      tasks: [...dayState.tasks, ...newTasks],
    };
    setDayState(updatedState);

    const newSchedule = generateSchedule(updatedState);
    setSchedule(newSchedule);
    setExplanations([]);
    setDroppedTasks([]);
    setRecoveryMode(false);
  };

  const applyDisruption = (disruption: Disruption) => {
    const result = reschedule(dayState, schedule, disruption);
    // Update dayState tasks to reflect rescheduled state
    const updatedTasks = result.slots
      .filter(s => !s.isBuffer)
      .map(s => s.task);
    setDayState({ ...dayState, tasks: updatedTasks });
    setSchedule(result.slots);
    setExplanations(result.explanations);
    setDroppedTasks(result.droppedTasks);
    setRecoveryMode(result.recoveryMode);
  };

  const markComplete = (taskId: string) => {
    const updatedTasks = dayState.tasks.map(t =>
      t.id === taskId ? { ...t, completed: true } : t
    );
    const updatedState = { ...dayState, tasks: updatedTasks };
    setDayState(updatedState);

    const newSchedule = generateSchedule(updatedState);
    setSchedule(newSchedule);
  };

  const resetDay = () => {
    setDayState(createDayState());
    setSchedule([]);
    setExplanations([]);
    setDroppedTasks([]);
    setRecoveryMode(false);
  };

  return (
    <DayContext.Provider
      value={{
        dayState,
        schedule,
        explanations,
        droppedTasks,
        recoveryMode,
        addTasksFromText,
        applyDisruption,
        markComplete,
        resetDay,
      }}
    >
      {children}
    </DayContext.Provider>
  );
};
