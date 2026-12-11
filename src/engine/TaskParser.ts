import { Task, DayState, createTask } from './Task';

function parseTime(timeStr: string, dayDate: string): number {
  let [time, modifier] = timeStr.trim().split(/(am|pm)/i);
  let [hoursStr, minutesStr] = time.split(':');
  let hours = parseInt(hoursStr, 10);
  let minutes = minutesStr ? parseInt(minutesStr, 10) : 0;
  
  if (modifier) {
    modifier = modifier.toLowerCase();
    if (modifier === 'pm' && hours < 12) hours += 12;
    if (modifier === 'am' && hours === 12) hours = 0;
  } else {
    // heuristics for simple ranges like 10-6
    if (hours < 6) hours += 12; // assume pm if very early, usually 6 is PM
  }
  
  const d = new Date(`${dayDate}T00:00:00`);
  d.setHours(hours, minutes, 0, 0);
  return d.getTime();
}

/**
 * Parses natural language input into a list of Tasks.
 */
export function parseInput(text: string, dayState: DayState): Task[] {
  const tasks: Task[] = [];
  const parts = text.split(/[.,]/);
  
  for (const part of parts) {
    let s = part.trim();
    if (!s) continue;
    
    const lower = s.toLowerCase();
    
    let priority: 'must' | 'should' | 'optional' = 'should';
    let deadline: number | undefined = undefined;
    
    if (lower.includes('due tomorrow')) {
      priority = 'must';
      const d = new Date(`${dayState.date}T23:59:59`);
      d.setDate(d.getDate() + 1);
      deadline = d.getTime();
      s = s.replace(/due tomorrow/i, '').trim();
    } else if (lower.includes('must do') || lower.includes('high priority')) {
      priority = 'must';
      s = s.replace(/must do/i, '').replace(/high priority/i, '').trim();
    }
    
    // Relative
    if (lower.startsWith('after ')) {
      const match = s.match(/after\s+(.*?):(.*)/i);
      if (match) {
        const afterWhat = match[1].trim();
        const rest = match[2].trim();
        
        const subTasks = rest.split(/ and /).filter(x => x.trim());
        for (const sub of subTasks) {
          tasks.push(parseDurationOrFlexible(sub, priority, deadline, afterWhat));
        }
        continue;
      }
    }
    
    // Fixed range: Office 10-6, Work 9:00-17:00, Office 10am-6pm
    const rangeMatch = s.match(/^(.*?)\s+(\d{1,2}(?::\d{2})?(?:am|pm)?)-(\d{1,2}(?::\d{2})?(?:am|pm)?)$/i);
    if (rangeMatch) {
      const title = rangeMatch[1].trim();
      const start = parseTime(rangeMatch[2], dayState.date);
      let end = parseTime(rangeMatch[3], dayState.date);
      
      // Heuristic: if end <= start, it's probably PM e.g. 10-6 -> 6 is 18:00
      if (end <= start) end += 12 * 60 * 60 * 1000;
      
      tasks.push(createTask({
        title,
        duration: (end - start) / 60000,
        type: 'fixed',
        priority,
        fixedStart: start,
        fixedEnd: end,
        deadline,
        elasticity: 0
      }));
      continue;
    }
    
    // Fixed apt: Doctor at 7pm
    const aptMatch = s.match(/^(.*?)\s+at\s+(\d{1,2}(?::\d{2})?(?:am|pm)?)$/i);
    if (aptMatch) {
      const title = aptMatch[1].trim();
      const start = parseTime(aptMatch[2], dayState.date);
      tasks.push(createTask({
        title,
        duration: 60,
        type: 'fixed',
        priority,
        fixedStart: start,
        fixedEnd: start + 60 * 60000,
        deadline,
        elasticity: 0
      }));
      continue;
    }
    
    tasks.push(parseDurationOrFlexible(s, priority, deadline));
  }
  
  // Link relative IDs
  for (const t of tasks) {
    if (t.type === 'relative' && t.relativeTo) {
      const parent = tasks.find(x => x.title.toLowerCase().includes(t.relativeTo!.toLowerCase()) || t.relativeTo!.toLowerCase().includes(x.title.toLowerCase()));
      if (parent) {
        t.relativeTo = parent.id;
      } else {
        t.type = 'flexible';
        t.relativeTo = undefined;
      }
    }
  }
  
  return tasks;
}

function parseDurationOrFlexible(text: string, priority: 'must' | 'should' | 'optional', deadline?: number, relativeTo?: string): Task {
  const s = text.trim();
  const durMatch = s.match(/(.*?)\s+(\d+)\s*(h|hr|m|min)$/i);
  let title = s;
  let duration = 30;
  
  if (durMatch) {
    title = durMatch[1].trim();
    const val = parseInt(durMatch[2], 10);
    const unit = durMatch[3].toLowerCase();
    duration = unit.startsWith('h') ? val * 60 : val;
  }
  
  return createTask({
    title,
    duration,
    type: relativeTo ? 'relative' : 'flexible',
    priority,
    deadline,
    relativeTo,
    relativePosition: relativeTo ? 'after' : undefined,
    elasticity: priority === 'must' ? 0.2 : 0.8
  });
}
