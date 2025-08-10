import { useState } from 'react';
import Calendar from './components/Calendar/Calendar';
import FilterPanel from './components/Panel/FilterPanel';
import type { Task, TaskCategory } from './types/Task';
import './App.css';
import { Box } from '@mui/material';

const defaultCategories: TaskCategory[] = ['To Do', 'In Progress', 'Review', 'Completed'];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filters, setFilters] = useState<{ categories: TaskCategory[]; duration: number | null; search: string }>({
    categories: [],
    duration: null,
    search: '',
  });

  // Filter tasks logic
  const filteredTasks = tasks.filter(task => {
    // Category
    if (filters.categories.length > 0 && !filters.categories.includes(task.category)) return false;
    // Duration
    if (filters.duration) {
      const start = new Date(task.start);
      const end = new Date(task.end);
      const withinDuration = (end.getTime() - start.getTime()) / (1000 * 3600 * 24) < filters.duration * 7;
      if (!withinDuration) return false;
    }
    // Name search
    if (filters.search && !task.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  // Handler for adding a new task from Calendar
  const handleAddTask = (task: Task) => {
    setTasks([...tasks, task]);
  };

  // Handler for moving a task to a new day
  const handleTaskMove = (taskId: string, newDay: Date) => {
    setTasks(tasks => tasks.map(task => {
      if (task.id !== taskId) return task;
      // Calculate duration
      const start = new Date(task.start);
      const end = new Date(task.end);
      const duration = (end.getTime() - start.getTime()) / (1000 * 3600 * 24);
      // Move so that newDay is the new start, keep duration
      const newStart = new Date(newDay);
      const newEnd = new Date(newStart);
      newEnd.setDate(newStart.getDate() + duration);
      return { ...task, start: newStart.toISOString(), end: newEnd.toISOString() };
    }));
  };

  // Handler for resizing a task
  const handleTaskResize = (taskId: string, newStart?: Date, newEnd?: Date) => {
    setTasks(tasks => tasks.map(task => {
      if (task.id !== taskId) return task;
      let start = new Date(task.start);
      let end = new Date(task.end);
      if (newStart) start = newStart;
      if (newEnd) end = newEnd;
      // Ensure start is before end
      if (start > end) [start, end] = [end, start];
      return { ...task, start: start.toISOString(), end: end.toISOString() };
    }));
  };

  return (
    <Box sx={{ p: 3 }}>
      <h2>Month View Task Planner</h2>
      <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
        <Box sx={{ flex: 1 }}>
          <FilterPanel filters={filters} setFilters={setFilters} categories={defaultCategories} />
        </Box>
        <Box sx={{ flex: 2 }}>
          <Calendar tasks={filteredTasks} onAddTask={handleAddTask} onTaskMove={handleTaskMove} onTaskResize={handleTaskResize} />
        </Box>
      </Box>
      <div style={{ marginTop: 20, fontSize: '13px', color: '#888' }}>Drag to select days on calendar to add a task!</div>
    </Box>
  );
}
