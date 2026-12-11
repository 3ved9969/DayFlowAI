import { Task, DayState, ScheduleSlot } from './Task';

/**
 * Generates a schedule based on a DayState, taking into account fixed, relative, and flexible tasks.
 */
export function generateSchedule(dayState: DayState): ScheduleSlot[] {
  let slots: ScheduleSlot[] = [];
  const bufferMs = dayState.bufferMinutes * 60000;
  
  // Separate tasks
  const fixed = dayState.tasks.filter(t => t.type === 'fixed' && t.fixedStart != null);
  const relative = dayState.tasks.filter(t => t.type === 'relative');
  const flexible = dayState.tasks.filter(t => t.type === 'flexible');
  
  // Place fixed tasks
  for (const t of fixed) {
    slots.push({
      task: t,
      start: t.fixedStart!,
      end: t.fixedEnd || (t.fixedStart! + t.duration * 60000),
      isBuffer: false
    });
  }
  
  // Resolve relative tasks
  let placedIds = new Set(fixed.map(t => t.id));
  let toPlaceRel = [...relative];
  let iterations = 0;
  
  while (toPlaceRel.length > 0 && iterations < 100) {
    iterations++;
    for (let i = 0; i < toPlaceRel.length; i++) {
      const t = toPlaceRel[i];
      if (!t.relativeTo) {
        flexible.push(t);
        toPlaceRel.splice(i, 1);
        i--;
        continue;
      }
      
      const parentSlot = slots.find(s => s.task.id === t.relativeTo);
      if (parentSlot) {
        const start = parentSlot.end + bufferMs; // add buffer after parent
        slots.push({
          task: t,
          start: start,
          end: start + t.duration * 60000,
          isBuffer: false
        });
        placedIds.add(t.id);
        toPlaceRel.splice(i, 1);
        i--;
      }
    }
  }
  
  // Unresolved relative tasks become flexible
  flexible.push(...toPlaceRel);
  
  // Sort slots by start time to find windows
  slots.sort((a, b) => a.start - b.start);
  
  // Sort flexible tasks
  flexible.sort((a, b) => {
    const pWeight = { 'must': 3, 'should': 2, 'optional': 1 };
    if (pWeight[a.priority] !== pWeight[b.priority]) {
      return pWeight[b.priority] - pWeight[a.priority];
    }
    if (a.deadline && b.deadline) return a.deadline - b.deadline;
    if (a.deadline) return -1;
    if (b.deadline) return 1;
    return 0;
  });
  
  let currentTime = dayState.dayStart;
  
  for (const t of flexible) {
    let placed = false;
    
    // Find window
    for (let i = 0; i <= slots.length; i++) {
      const windowStart = i === 0 ? Math.max(currentTime, dayState.dayStart) : slots[i-1].end + bufferMs;
      const windowEnd = i === slots.length ? dayState.dayEnd : slots[i].start - bufferMs;
      
      if (windowEnd - windowStart >= t.duration * 60000) {
        slots.splice(i, 0, {
          task: t,
          start: windowStart,
          end: windowStart + t.duration * 60000,
          isBuffer: false
        });
        placed = true;
        break;
      }
    }
    
    if (!placed) {
      // Put at the end, even if it goes past dayEnd
      const lastEnd = slots.length > 0 ? slots[slots.length-1].end : dayState.dayStart;
      const start = slots.length > 0 ? lastEnd + bufferMs : Math.max(lastEnd, dayState.dayStart);
      slots.push({
        task: t,
        start,
        end: start + t.duration * 60000,
        isBuffer: false
      });
    }
  }
  
  slots.sort((a, b) => a.start - b.start);
  
  // Set schedule on tasks
  for (const s of slots) {
    s.task.scheduledStart = s.start;
    s.task.scheduledEnd = s.end;
  }
  
  return slots;
}
