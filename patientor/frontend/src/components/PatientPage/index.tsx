import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Alert, Box, Button, Typography } from '@mui/material';
import MaleIcon from '@mui/icons-material/Male';
import FemaleIcon from '@mui/icons-material/Female';
import TransgenderIcon from '@mui/icons-material/Transgender';
import { Diagnosis, EntryWithoutId, Gender, Patient } from '../../types';
import patientService from '../../services/patients';
import EntryDetails from './EntryDetails';
import AddEntryForm from './AddEntryForm';

interface PatientPageProps {
  diagnoses: Diagnosis[];
}

const PatientPage = ({ diagnoses }: PatientPageProps) => {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      patientService.getById(id).then((data) => {
        setPatient(data);
      });
    }
  }, [id]);

  if (!patient) {
    return <Typography>Loading patient...</Typography>;
  }

  const renderGenderIcon = (gender: Gender) => {
    switch (gender) {
      case Gender.Male:
        return <MaleIcon />;
      case Gender.Female:
        return <FemaleIcon />;
      default:
        return <TransgenderIcon />;
    }
  };

  const handleAddEntry = async (values: EntryWithoutId) => {
    try {
      const addedEntry = await patientService.createEntry(patient.id, values);
      setPatient({
        ...patient,
        entries: patient.entries.concat(addedEntry),
      });
      setFormOpen(false);
      setError(null);
    } catch (e: unknown) {
      if (axios.isAxiosError(e)) {
        if (typeof e.response?.data === 'string') {
          setError(e.response.data);
        } else if (
          e.response?.data &&
          typeof e.response.data === 'object' &&
          'error' in e.response.data
        ) {
          const issues = e.response.data.error;
          if (Array.isArray(issues)) {
            setError(
              issues
                .map((issue: { message?: string }) => issue.message ?? JSON.stringify(issue))
                .join(', ')
            );
          } else {
            setError(JSON.stringify(issues));
          }
        } else {
          setError(e.message);
        }
      } else {
        setError('Unknown error occurred');
      }
    }
  };

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h4" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {patient.name} {renderGenderIcon(patient.gender)}
      </Typography>
      <Typography variant="body1">ssn: {patient.ssn}</Typography>
      <Typography variant="body1">occupation: {patient.occupation}</Typography>

      {error && (
        <Alert severity="error" sx={{ my: 2 }}>
          {error}
        </Alert>
      )}

      {formOpen ? (
        <AddEntryForm
          diagnoses={diagnoses}
          onSubmit={handleAddEntry}
          onCancel={() => {
            setFormOpen(false);
            setError(null);
          }}
        />
      ) : (
        <Button
          variant="contained"
          sx={{ my: 2 }}
          onClick={() => setFormOpen(true)}
        >
          Add New Entry
        </Button>
      )}

      <Typography variant="h5" sx={{ mt: 2, mb: 1 }}>
        entries
      </Typography>

      {patient.entries.map((entry) => (
        <EntryDetails key={entry.id} entry={entry} diagnoses={diagnoses} />
      ))}
    </Box>
  );
};

export default PatientPage;