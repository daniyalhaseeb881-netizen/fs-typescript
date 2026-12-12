import { Box, Typography } from '@mui/material';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import WorkIcon from '@mui/icons-material/Work';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import { Diagnosis, Entry } from '../../types';
import HealthRatingBar from '../HealthRatingBar';

interface EntryDetailsProps {
  entry: Entry;
  diagnoses: Diagnosis[];
}

const assertNever = (value: never): never => {
  throw new Error(
    `Unhandled discriminated union member: ${JSON.stringify(value)}`
  );
};

const EntryDetails = ({ entry, diagnoses }: EntryDetailsProps) => {
  const getDiagnosisName = (code: string): string => {
    const found = diagnoses.find((d) => d.code === code);
    return found ? found.name : '';
  };

  const renderTypeSpecificDetails = () => {
    switch (entry.type) {
      case 'Hospital':
        return (
          <Typography variant="body2">
            Discharge: {entry.discharge.date} — {entry.discharge.criteria}
          </Typography>
        );
      case 'OccupationalHealthcare':
        return (
          <>
            {entry.sickLeave && (
              <Typography variant="body2">
                Sick leave: {entry.sickLeave.startDate} to {entry.sickLeave.endDate}
              </Typography>
            )}
          </>
        );
      case 'HealthCheck':
        return <HealthRatingBar showText={false} rating={entry.healthCheckRating} />;
      default:
        return assertNever(entry);
    }
  };

  const renderHeaderIcon = () => {
    switch (entry.type) {
      case 'Hospital':
        return <LocalHospitalIcon fontSize="small" />;
      case 'OccupationalHealthcare':
        return (
          <>
            <WorkIcon fontSize="small" /> <strong>{entry.employerName}</strong>
          </>
        );
      case 'HealthCheck':
        return <MedicalServicesIcon fontSize="small" />;
      default:
        return assertNever(entry);
    }
  };

  return (
    <Box
      sx={{
        border: '1px solid #333',
        borderRadius: 2,
        p: 2,
        mb: 2,
      }}
    >
      <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <span>{entry.date}</span>
        {renderHeaderIcon()}
      </Typography>

      <Typography variant="body2" sx={{ fontStyle: 'italic', my: 0.5 }}>
        {entry.description}
      </Typography>

      {entry.diagnosisCodes && entry.diagnosisCodes.length > 0 && (
        <ul>
          {entry.diagnosisCodes.map((code) => (
            <li key={code}>
              {code} {getDiagnosisName(code)}
            </li>
          ))}
        </ul>
      )}

      {renderTypeSpecificDetails()}

      <Typography variant="body2" sx={{ mt: 1 }}>
        diagnose by {entry.specialist}
      </Typography>
    </Box>
  );
};

export default EntryDetails;