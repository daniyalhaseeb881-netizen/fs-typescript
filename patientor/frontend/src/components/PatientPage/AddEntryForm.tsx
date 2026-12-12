import { useState, SyntheticEvent } from 'react';
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Select,
  SelectChangeEvent,
  TextField,
  Typography,
  Checkbox,
  ListItemText,
} from '@mui/material';
import { Diagnosis, EntryWithoutId, HealthCheckRating } from '../../types';

interface AddEntryFormProps {
  diagnoses: Diagnosis[];
  onSubmit: (values: EntryWithoutId) => Promise<void>;
  onCancel: () => void;
}

type EntryTypeOption = 'HealthCheck' | 'Hospital' | 'OccupationalHealthcare';

const AddEntryForm = ({ diagnoses, onSubmit, onCancel }: AddEntryFormProps) => {
  const [entryType, setEntryType] = useState<EntryTypeOption>('HealthCheck');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [specialist, setSpecialist] = useState('');
  const [diagnosisCodes, setDiagnosisCodes] = useState<string[]>([]);

  // HealthCheck specific
  const [healthCheckRating, setHealthCheckRating] = useState<HealthCheckRating>(
    HealthCheckRating.Healthy
  );

  // Hospital specific
  const [dischargeDate, setDischargeDate] = useState('');
  const [dischargeCriteria, setDischargeCriteria] = useState('');

  // OccupationalHealthcare specific
  const [employerName, setEmployerName] = useState('');
  const [sickLeaveStart, setSickLeaveStart] = useState('');
  const [sickLeaveEnd, setSickLeaveEnd] = useState('');

  const handleCodesChange = (event: SelectChangeEvent<typeof diagnosisCodes>) => {
    const {
      target: { value },
    } = event;
    setDiagnosisCodes(typeof value === 'string' ? value.split(',') : value);
  };

  const handleSubmit = async (event: SyntheticEvent) => {
    event.preventDefault();

    const basePayload = {
      description,
      date,
      specialist,
      ...(diagnosisCodes.length > 0 ? { diagnosisCodes } : {}),
    };

    let payload: EntryWithoutId;

    if (entryType === 'HealthCheck') {
      payload = {
        ...basePayload,
        type: 'HealthCheck',
        healthCheckRating,
      };
    } else if (entryType === 'Hospital') {
      payload = {
        ...basePayload,
        type: 'Hospital',
        discharge: {
          date: dischargeDate,
          criteria: dischargeCriteria,
        },
      };
    } else {
      payload = {
        ...basePayload,
        type: 'OccupationalHealthcare',
        employerName,
        ...(sickLeaveStart || sickLeaveEnd
          ? {
              sickLeave: {
                startDate: sickLeaveStart,
                endDate: sickLeaveEnd,
              },
            }
          : {}),
      };
    }

    await onSubmit(payload);
  };

  return (
    <Box
      sx={{
        border: '2px dashed #555',
        borderRadius: 2,
        p: 2,
        my: 2,
      }}
    >
      <Typography variant="h6" gutterBottom>
        New {entryType} entry
      </Typography>

      <FormControl fullWidth margin="normal">
        <InputLabel id="entry-type-label">Entry Type</InputLabel>
        <Select
          labelId="entry-type-label"
          value={entryType}
          label="Entry Type"
          onChange={(e) => setEntryType(e.target.value as EntryTypeOption)}
        >
          <MenuItem value="HealthCheck">HealthCheck</MenuItem>
          <MenuItem value="Hospital">Hospital</MenuItem>
          <MenuItem value="OccupationalHealthcare">OccupationalHealthcare</MenuItem>
        </Select>
      </FormControl>

      <form onSubmit={handleSubmit}>
        <TextField
          label="Description"
          fullWidth
          margin="dense"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <TextField
          label="Date"
          type="date"
          fullWidth
          margin="dense"
          InputLabelProps={{ shrink: true }}
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <TextField
          label="Specialist"
          fullWidth
          margin="dense"
          value={specialist}
          onChange={(e) => setSpecialist(e.target.value)}
        />

        <FormControl fullWidth margin="dense">
          <InputLabel id="diagnosis-codes-label">Diagnosis codes</InputLabel>
          <Select
            labelId="diagnosis-codes-label"
            multiple
            value={diagnosisCodes}
            onChange={handleCodesChange}
            input={<OutlinedInput label="Diagnosis codes" />}
            renderValue={(selected) => selected.join(', ')}
          >
            {diagnoses.map((d) => (
              <MenuItem key={d.code} value={d.code}>
                <Checkbox checked={diagnosisCodes.indexOf(d.code) > -1} />
                <ListItemText primary={`${d.code} - ${d.name}`} />
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {entryType === 'HealthCheck' && (
          <FormControl fullWidth margin="dense">
            <InputLabel id="health-rating-label">Healthcheck rating</InputLabel>
            <Select
              labelId="health-rating-label"
              value={healthCheckRating}
              label="Healthcheck rating"
              onChange={(e) =>
                setHealthCheckRating(Number(e.target.value) as HealthCheckRating)
              }
            >
              <MenuItem value={HealthCheckRating.Healthy}>0 - Healthy</MenuItem>
              <MenuItem value={HealthCheckRating.LowRisk}>1 - LowRisk</MenuItem>
              <MenuItem value={HealthCheckRating.HighRisk}>2 - HighRisk</MenuItem>
              <MenuItem value={HealthCheckRating.CriticalRisk}>
                3 - CriticalRisk
              </MenuItem>
            </Select>
          </FormControl>
        )}

        {entryType === 'Hospital' && (
          <>
            <TextField
              label="Discharge date"
              type="date"
              fullWidth
              margin="dense"
              InputLabelProps={{ shrink: true }}
              value={dischargeDate}
              onChange={(e) => setDischargeDate(e.target.value)}
            />
            <TextField
              label="Discharge criteria"
              fullWidth
              margin="dense"
              value={dischargeCriteria}
              onChange={(e) => setDischargeCriteria(e.target.value)}
            />
          </>
        )}

        {entryType === 'OccupationalHealthcare' && (
          <>
            <TextField
              label="Employer name"
              fullWidth
              margin="dense"
              value={employerName}
              onChange={(e) => setEmployerName(e.target.value)}
            />
            <TextField
              label="Sick leave start date"
              type="date"
              fullWidth
              margin="dense"
              InputLabelProps={{ shrink: true }}
              value={sickLeaveStart}
              onChange={(e) => setSickLeaveStart(e.target.value)}
            />
            <TextField
              label="Sick leave end date"
              type="date"
              fullWidth
              margin="dense"
              InputLabelProps={{ shrink: true }}
              value={sickLeaveEnd}
              onChange={(e) => setSickLeaveEnd(e.target.value)}
            />
          </>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
          <Button variant="contained" color="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" color="primary">
            Add
          </Button>
        </Box>
      </form>
    </Box>
  );
};

export default AddEntryForm;