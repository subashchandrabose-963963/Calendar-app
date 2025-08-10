import { useDraggable } from '@dnd-kit/core';
import type { Task } from '../../types/Task';
import { Box, Paper, Tooltip, Typography } from '@mui/material';
import { formatDistanceToNow } from 'date-fns';

type Props = {
  task: Task;
  day: Date;
  onTaskMove?: (taskId: string, newDay: Date) => void;
  onTaskResize?: (taskId: string, newStart?: Date, newEnd?: Date) => void;
};


export default function TaskBar({ task, day, onTaskMove, onTaskResize }: Props) {
  const categoryColors: { [c: string]: { bg: string, border: string } } = {
    'To Do': { bg: '#E3F2FD', border: '#2196F3' },
    'In Progress': { bg: '#FFF3E0', border: '#FF9800' },
    'Review': { bg: '#FFEBEE', border: '#F44336' },
    'Completed': { bg: '#E8F5E9', border: '#4CAF50' },
  };

  const colors = categoryColors[task.category] || { bg: '#f5f5f5', border: '#9e9e9e' };
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
    data: { task, day },
  });

  // Left handle for resizing start
  const { setNodeRef: setLeftRef, listeners: leftListeners } = useDraggable({
    id: `${task.id}-resize-left`,
    data: { type: 'resize-left', task },
  });
  // Right handle for resizing end
  const { setNodeRef: setRightRef, listeners: rightListeners } = useDraggable({
    id: `${task.id}-resize-right`,
    data: { type: 'resize-right', task },
  });

  return (
    <Tooltip 
      title={
        <div>
          <Typography variant="subtitle2">{task.name}</Typography>
          <Typography variant="caption" display="block">Category: {task.category}</Typography>
          <Typography variant="caption" display="block">
            Created {formatDistanceToNow(new Date(task.start))} ago
          </Typography>
        </div>
      }
      arrow
    >
      <Paper
        ref={setNodeRef}
        {...listeners}
        {...attributes}
        data-taskbar="true"
        elevation={isDragging ? 4 : 1}
        sx={{
          background: colors.bg,
          color: '#424242',
          borderRadius: 1,
          padding: '4px 8px',
          margin: '2px 0',
          fontSize: 12,
          border: `1px solid ${colors.border}`,
          maxWidth: '90%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          cursor: 'grab',
          opacity: isDragging ? 0.7 : 1,
          display: 'flex',
          alignItems: 'center',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            boxShadow: 3,
            transform: 'scale(1.02)',
          },
        }}
    >
      {/* Left resize handle */}
      <Box
        ref={setLeftRef}
        {...leftListeners}
        data-taskbar="true"
        component="div"
        sx={{
          width: 6,
          height: 20,
          background: colors.border + '40',
          borderRadius: '4px',
          marginRight: 1,
          cursor: 'ew-resize',
          transition: 'all 0.2s ease',
          '&:hover': {
            background: colors.border + '80',
            width: 8,
          }
        }}
        title="Drag to adjust start date"
      />
      <Typography
        variant="body2"
        sx={{
          flex: 1,
          minWidth: 0,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          fontWeight: 500,
        }}
      >
        {task.name}
      </Typography>
      {/* Right resize handle */}
      <Box
        ref={setRightRef}
        {...rightListeners}
        data-taskbar="true"
        component="div"
        sx={{
          width: 6,
          height: 20,
          background: colors.border + '40',
          borderRadius: '4px',
          marginLeft: 1,
          cursor: 'ew-resize',
          transition: 'all 0.2s ease',
          '&:hover': {
            background: colors.border + '80',
            width: 8,
          }
        }}
        title="Drag to adjust end date"
      />
    </Paper>
    </Tooltip>
  );
}
