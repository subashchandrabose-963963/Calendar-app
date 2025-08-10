// src/components/Calendar/Calendar.tsx
import { useState } from 'react';
import TaskModal from '../Modal/TaskModal';
import {
  eachDayOfInterval,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  addDays,
  isToday,
  format,
  isWithinInterval,
  isSameMonth
} from 'date-fns';
import type { Task, TaskCategory } from '../../types/Task';
import TaskBar from '../Task/TaskBar';
import { DndContext, useDroppable } from '@dnd-kit/core';
import { Box, Paper, Typography } from '@mui/material';

type CalendarProps = {
  tasks: Task[];
  onAddTask: (task: Task) => void;
  onTaskMove?: (taskId: string, newDay: Date) => void;
  onTaskResize?: (taskId: string, newStart?: Date, newEnd?: Date) => void;
};

const getMonthGrid = (month: Date) => {
  const start = startOfMonth(month);
  const monthEnd = endOfMonth(start);
  const gridStart = startOfWeek(start, { weekStartsOn: 0 });
  const gridEnd = addDays(monthEnd, 6 - monthEnd.getDay());
  return eachDayOfInterval({ start: gridStart, end: gridEnd });
};

export default function Calendar({ tasks, onAddTask, onTaskMove, onTaskResize }: CalendarProps) {
  const today = new Date();
  const days = getMonthGrid(today);
  const [dragStart, setDragStart] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedDays, setSelectedDays] = useState<Date[]>([]);
  const categories: TaskCategory[] = ['To Do', 'In Progress', 'Review', 'Completed'];

  const handleMouseDown = (idx: number) => setDragStart(idx);
  const handleMouseOver = (idx: number) => dragStart !== null && setDragOver(idx);
  const handleMouseUp = () => {
    if (dragStart !== null && dragOver !== null) {
      const indices = dragStart < dragOver ? [dragStart, dragOver] : [dragOver, dragStart];
      const selected = days.slice(indices[0], indices[1] + 1);
      setSelectedDays(selected);
      setShowModal(true);
    } else if (dragStart !== null && dragOver === null) {
      const selected = [days[dragStart]];
      setSelectedDays(selected);
      setShowModal(true);
    }
    setDragStart(null);
    setDragOver(null);
  };

  const handleTaskModalSubmit = (name: string, category: TaskCategory) => {
    setShowModal(false);
    if (selectedDays.length === 0) return;
    const start = selectedDays[0];
    const end = selectedDays[selectedDays.length - 1];
    const newTask: Task = {
      id: Date.now().toString(),
      name,
      category,
      start: start.toISOString(),
      end: end.toISOString(),
    };
    setSelectedDays([]);
    onAddTask(newTask);
  };

  /* ---- DayCell component: isolates useDroppable hook so hooks rules are respected ---- */
  function DayCell({ day, index }: { day: Date; index: number }) {
    const { setNodeRef, isOver } = useDroppable({
      id: day.toISOString(),
      data: { day }
    });

    const isSelected =
      dragStart !== null &&
      dragOver !== null &&
      ((index >= dragStart && index <= dragOver) || (index >= dragOver && index <= dragStart));
    const isCurrentMonth = isSameMonth(day, today);

    return (
      <Box
        ref={setNodeRef as any}
        key={day.toISOString()}
        sx={{
          minHeight: 100,
          p: 1,
          position: 'relative',
          borderRight: 1,
          borderBottom: 1,
          borderColor: 'divider',
          bgcolor: isOver
            ? 'primary.light'
            : isSelected
            ? 'action.selected'
            : isToday(day)
            ? 'primary.50'
            : !isCurrentMonth
            ? 'grey.50'
            : 'background.paper',
          '&:hover': {
            bgcolor: 'action.hover',
          },
          transition: 'background-color 0.2s ease',
        }}
        onMouseDown={() => handleMouseDown(index)}
        onMouseOver={() => handleMouseOver(index)}
        data-day={day.toISOString()}
        data-current={day.toISOString()} // string (not object) — avoids React/TS runtime errors
      >
        <Typography
          variant="caption"
          sx={{
            display: 'inline-block',
            width: 24,
            height: 24,
            lineHeight: '24px',
            textAlign: 'center',
            borderRadius: '50%',
            mb: 0.5,
            fontWeight: isToday(day) ? 600 : 400,
            color: !isCurrentMonth ? 'text.disabled' : isToday(day) ? 'primary.main' : 'text.primary',
          }}
        >
          {format(day, 'd')}
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {tasks
            .filter(task =>
              isWithinInterval(day, {
                start: new Date(task.start),
                end: new Date(task.end),
              })
            )
            .map(task => (
              <TaskBar key={task.id} task={task} day={day} onTaskMove={onTaskMove} onTaskResize={onTaskResize} />
            ))}
        </Box>
      </Box>
    );
  }

  return (
    <DndContext
      onDragEnd={({ active, over }) => {
        const activeData = (active?.data as any)?.current;
        const overId = over?.id as string | undefined;

        if (activeData) {
          // move
          if (!String(active.id).includes('resize')) {
            const task: Task | undefined = activeData.task;
            const fromDay: Date | undefined = activeData.day;
            const toDay = overId ? new Date(overId) : undefined;
            if (onTaskMove && task && toDay && fromDay && fromDay.toISOString() !== toDay.toISOString()) {
              onTaskMove(task.id, toDay);
            }
          } else {
            // resize
            const { type, task } = activeData as { type?: string; task?: Task };
            const toDay = overId ? new Date(overId) : undefined;
            if (onTaskResize && task && toDay) {
              if (type === 'resize-left') onTaskResize(task.id, toDay, undefined);
              else if (type === 'resize-right') onTaskResize(task.id, undefined, toDay);
            }
          }
        }
      }}
    >
      <Paper elevation={2} sx={{ borderRadius: 2, overflow: 'hidden', backgroundColor: 'background.paper' }}>
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="h6" color="primary">
            {format(today, 'MMMM yyyy')}
          </Typography>
        </Box>

        {/* Weekday header using Box grid (avoids Grid typings overload issues) */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: 1, borderColor: 'divider', bgcolor: 'grey.50' }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <Box
              key={d}
              sx={{
                p: 1,
                textAlign: 'center',
                fontWeight: 600,
                fontSize: '0.875rem',
                color: 'text.secondary',
              }}
            >
              {d}
            </Box>
          ))}
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0, bgcolor: '#fff' }} onMouseUp={handleMouseUp} onMouseLeave={() => { setDragStart(null); setDragOver(null); }}>
          {days.map((day, i) => (
            <DayCell key={day.toISOString()} day={day} index={i} />
          ))}
        </Box>

        <TaskModal
          open={showModal}
          startDate={selectedDays[0]}
          endDate={selectedDays[selectedDays.length - 1]}
          onClose={() => setShowModal(false)}
          onSubmit={handleTaskModalSubmit}
          categories={categories}
        />
      </Paper>
    </DndContext>
  );
}
