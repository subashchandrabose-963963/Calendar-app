import { useState, useEffect } from 'react';
import type { TaskCategory } from '../../types/Task';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmit: (name: string, category: TaskCategory) => void;
  categories: TaskCategory[];
  startDate?: Date;
  endDate?: Date;
};


export default function TaskModal({
  open,
  onClose,
  onSubmit,
  categories,
  startDate,
  endDate
}: Props) {
  const [name, setName] = useState('');
  const [cat, setCat] = useState<TaskCategory>(categories && categories.length > 0 ? categories[0] : 'To Do');
  const [error, setError] = useState(false);

  useEffect(() => {
    if (open) {
      setName('');
      setError(false);
    }
  }, [open]);

  const handleSubmit = () => {
    if (name.trim()) {
      onSubmit(name, cat);
      setName('');
      setError(false);
    } else {
      setError(true);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'To Do': return '#2196F3';
      case 'In Progress': return '#FF9800';
      case 'Review': return '#F44336';
      case 'Completed': return '#4CAF50';
      default: return '#757575';
    }
  };

  const handleCategoryChange = (event: SelectChangeEvent<string>) => {
    setCat(event.target.value as TaskCategory);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        }
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        Create New Task
      </DialogTitle>

      <DialogContent>
        <Box sx={{ pt: 1 }}>
          <TextField
            autoFocus
            fullWidth
            label="Task Name"
            variant="outlined"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(false);
            }}
            onKeyPress={handleKeyPress}
            error={error}
            helperText={error ? "Task name is required" : " "}
            sx={{ mb: 2 }}
          />

          <FormControl fullWidth variant="outlined">
            <InputLabel>Category</InputLabel>
            <Select
              value={cat}
              onChange={handleCategoryChange}
              label="Category"
              sx={{
                '& .MuiSelect-select': {
                  color: getCategoryColor(cat),
                  fontWeight: 500
                }
              }}
            >
              {categories.map((category) => (
                <MenuItem
                  key={category}
                  value={category}
                  sx={{
                    color: getCategoryColor(category),
                    fontWeight: 500
                  }}
                >
                  {category}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {startDate && endDate && (
            <Box sx={{ mt: 2, color: 'text.secondary', fontSize: 14 }}>
              Duration: {
                startDate.toLocaleDateString() === endDate.toLocaleDateString()
                  ? startDate.toLocaleDateString()
                  : `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`
              }
            </Box>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={!name.trim()}
          sx={{
            px: 3,
            backgroundColor: getCategoryColor(cat),
            '&:hover': {
              backgroundColor: getCategoryColor(cat) + 'dd',
            }
          }}
        >
          Create Task
        </Button>
      </DialogActions>
    </Dialog>
  );
}
