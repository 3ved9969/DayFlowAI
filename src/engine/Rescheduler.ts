import { Task, DayState, ScheduleSlot, Disruption, RescheduleResult } from './Task';
import { generateSchedule } from './Scheduler';
import { explain } from './Explainer';

/**
 * Handles rescheduling logic in the event of disruptions, optionally engaging recovery mode.
 */
export function reschedule(dayState: DayState, currentSchedule: ScheduleSlot[], disruption: Disruption): RescheduleResult {
  const newTasks = [...dayState.tasks];
  
  // Apply disruption
  if (disruption.type === 'cancel') {
    const idx = newTasks.findIndex(t => t.id === disruption.taskId);
    if (idx !== -1) newTasks.splice(idx, 1);
  } else if (disruption.type === 'add' && disruption.newTask) {
    newTasks.push(disruption.newTask);
  } else {
    const task = newTasks.find(t => t.id === disruption.taskId);
    if (task) {
      if (disruption.type === 'delay' && disruption.delayMinutes) {
        task.type = 'fixed';
        task.fixedStart = (task.scheduledStart || 0) + disruption.delayMinutes * 60000;
        task.fixedEnd = task.fixedStart + task.duration * 60000;
      } else if (disruption.type === 'extend' && disruption.extraMinutes) {
        task.duration += disruption.extraMinutes;
        if (task.type === 'fixed' && task.fixedEnd) {
          task.fixedEnd += disruption.extraMinutes * 60000;
        }
      }
    }
  }
  
  const newState = { ...dayState, tasks: newTasks };
  let newSlots = generateSchedule(newState);
  
  let recoveryMode = false;
  const droppedTasks: Task[] = [];
  
  // Check boundary (dayEnd) for recovery mode
  const checkBoundary = () => newSlots.length > 0 && newSlots[newSlots.length - 1].end > dayState.dayEnd;
  
  if (checkBoundary()) {
    recoveryMode = true;
    
    // Try dropping optional tasks
    const optionals = newTasks.filter(t => t.priority === 'optional');
    for (const opt of optionals) {
      if (checkBoundary()) {
        droppedTasks.push(opt);
        const idx = newTasks.findIndex(t => t.id === opt.id);
        if (idx !== -1) newTasks.splice(idx, 1);
        newState.tasks = newTasks;
        newSlots = generateSchedule(newState);
      }
    }
    
    // Try shrinking should tasks (up to 50%)
    if (checkBoundary()) {
      const shoulds = newTasks.filter(t => t.priority === 'should' && t.elasticity > 0);
      for (const sh of shoulds) {
        if (checkBoundary()) {
          sh.duration = Math.max(15, sh.duration * 0.5); // Shrink 50%, min 15
          newState.tasks = newTasks;
          newSlots = generateSchedule(newState);
        }
      }
    }
    
    // Try dropping should tasks if still overflowing
    if (checkBoundary()) {
      const shoulds = newTasks.filter(t => t.priority === 'should');
      for (const sh of shoulds) {
        if (checkBoundary()) {
          droppedTasks.push(sh);
          const idx = newTasks.findIndex(t => t.id === sh.id);
          if (idx !== -1) newTasks.splice(idx, 1);
          newState.tasks = newTasks;
          newSlots = generateSchedule(newState);
        }
      }
    }
  }
  
  const explanations = explain(currentSchedule, newSlots);
  
  return {
    slots: newSlots,
    explanations,
    droppedTasks,
    recoveryMode
  };
}
