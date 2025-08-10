import { Box, FormGroup, FormControlLabel, Checkbox, Radio, RadioGroup, TextField, Paper, Typography, InputAdornment } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import type { TaskCategory } from "../../types/Task";

type Props = {
  filters: { categories: TaskCategory[]; duration: number | null; search: string };
  setFilters: (f: any) => void;
  categories: TaskCategory[];
};

export default function FilterPanel({ filters, setFilters, categories }: Props) {
  const handleCatChange = (cat: TaskCategory) => {
    setFilters({
      ...filters,
      categories: filters.categories.includes(cat)
        ? filters.categories.filter(c => c !== cat)
        : [...filters.categories, cat]
    });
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

  return (
    <Paper 
      elevation={2}
      sx={{
        p: 2,
        borderRadius: 2,
        backgroundColor: 'background.paper',
      }}
    >
      {/* Search */}
      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          variant="outlined"
          size="small"
          placeholder="Search tasks..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {/* Categories */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle2" gutterBottom color="text.secondary">
          Categories
        </Typography>
        <FormGroup>
          {categories.map((category) => (
            <FormControlLabel
              key={category}
              control={
                <Checkbox
                  checked={filters.categories.includes(category)}
                  onChange={() => handleCatChange(category)}
                  sx={{
                    '&.Mui-checked': {
                      color: getCategoryColor(category)
                    }
                  }}
                />
              }
              label={category}
            />
          ))}
        </FormGroup>
      </Box>

      {/* Duration */}
      <Box>
        <Typography variant="subtitle2" gutterBottom color="text.secondary">
          Time Range
        </Typography>
        <RadioGroup
          value={filters.duration}
          onChange={(e) => setFilters({ ...filters, duration: e.target.value === 'null' ? null : Number(e.target.value) })}
        >
          {[1, 2, 3].map((weeks) => (
            <FormControlLabel
              key={weeks}
              value={weeks}
              control={<Radio color="primary" />}
              label={`Within ${weeks} week${weeks > 1 ? 's' : ''}`}
            />
          ))}
          <FormControlLabel
            value="null"
            control={<Radio color="primary" />}
            label="All time"
          />
        </RadioGroup>
      </Box>
    </Paper>
  );
}
