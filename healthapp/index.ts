import express from 'express';
import { calculateBmi } from './bmiCalculator.ts';
import { calculateExercises } from './exerciseCalculator.ts';

const app = express();
app.use(express.json());

// Exercise 9.4: Hello endpoint
app.get('/hello', (_req, res) => {
  res.send('Hello Full Stack!');
});

// Exercise 9.5: WebBMI endpoint
app.get('/bmi', (req, res) => {
  const { height, weight } = req.query;

  if (
    typeof height !== 'string' ||
    typeof weight !== 'string' ||
    !height ||
    !weight ||
    isNaN(Number(height)) ||
    isNaN(Number(weight)) ||
    Number(height) <= 0 ||
    Number(weight) <= 0
  ) {
    res.status(400).json({ error: 'malformatted parameters' });
    return;
  }

  const heightNum = Number(height);
  const weightNum = Number(weight);
  const bmi = calculateBmi(heightNum, weightNum);

  res.json({
    weight: weightNum,
    height: heightNum,
    bmi
  });
});

// Exercise 9.7: WebExercises endpoint
app.post('/exercises', (req, res) => {
  const body: unknown = req.body;

  if (
    !body ||
    typeof body !== 'object' ||
    !('daily_exercises' in body) ||
    !('target' in body)
  ) {
    res.status(400).json({ error: 'parameters missing' });
    return;
  }

  const { daily_exercises, target } = body;

  if (daily_exercises === undefined || target === undefined) {
    res.status(400).json({ error: 'parameters missing' });
    return;
  }

  if (!Array.isArray(daily_exercises) || daily_exercises.length === 0) {
    res.status(400).json({ error: 'malformatted parameters' });
    return;
  }

  const exercises: number[] = daily_exercises.map((d: unknown) => {
    if (typeof d === 'boolean' || d === '' || d === null || isNaN(Number(d))) {
      return NaN;
    }
    return Number(d);
  });

  if (
    typeof target === 'boolean' ||
    target === '' ||
    target === null ||
    isNaN(Number(target)) ||
    exercises.some((hours) => isNaN(hours))
  ) {
    res.status(400).json({ error: 'malformatted parameters' });
    return;
  }

  const result = calculateExercises(exercises, Number(target));
  res.json(result);
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});