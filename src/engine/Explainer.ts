import { ScheduleSlot } from './Task';

/**
 * Helper to format epoch milliseconds to a readable time string.
 */
export function formatTime(epochMs: number): string {
  const d = new Date(epochMs);
  let h = d.getHours();
  const m = d.getMinutes().toString().padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  h = h ? h : 12;
  return `${h}:${m} ${ampm}`;
}

/**
 * Compares two schedules and produces natural language explanations of what changed.
 */
export function explain(before: ScheduleSlot[], after: ScheduleSlot[]): string[] {
  const explanations: string[] = [];
  
  const beforeMap = new Map<string, ScheduleSlot>();
  before.forEach(slot => {
    if (!slot.isBuffer) beforeMap.set(slot.task.id, slot);
  });
  
  const afterMap = new Map<string, ScheduleSlot>();
  after.forEach(slot => {
    if (!slot.isBuffer) afterMap.set(slot.task.id, slot);
  });
  
  for (const [id, afterSlot] of afterMap.entries()) {
    const beforeSlot = beforeMap.get(id);
    if (!beforeSlot) {
      explanations.push(`${afterSlot.task.title} was added to the schedule from ${formatTime(afterSlot.start)} to ${formatTime(afterSlot.end)}.`);
      continue;
    }
    
    const beforeDur = (beforeSlot.end - beforeSlot.start) / 60000;
    const afterDur = (afterSlot.end - afterSlot.start) / 60000;
    
    if (beforeSlot.start !== afterSlot.start && beforeDur === afterDur) {
      explanations.push(`${afterSlot.task.title} moved from ${formatTime(beforeSlot.start)} to ${formatTime(afterSlot.start)} because of the schedule changes.`);
    } else if (beforeDur !== afterDur) {
      explanations.push(`${afterSlot.task.title} shortened from ${beforeDur}m to ${afterDur}m to fit your schedule.`);
    }
  }
  
  for (const [id, beforeSlot] of beforeMap.entries()) {
    if (!afterMap.has(id)) {
      explanations.push(`${beforeSlot.task.title} moved to tomorrow because higher priority tasks need the time.`);
    }
  }
  
  return explanations;
}
