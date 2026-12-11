import { useState, useEffect, type SyntheticEvent } from 'react';
import axios from 'axios';
import diaryService from './services/diaryService';
import {
  WEATHER_OPTIONS,
  VISIBILITY_OPTIONS,
  type DiaryEntry,
  type Weather,
  type Visibility
} from './types';

const App = () => {
  const [diaries, setDiaries] = useState<DiaryEntry[]>([]);
  const [date, setDate] = useState('');
  const [visibility, setVisibility] = useState<Visibility>('great');
  const [weather, setWeather] = useState<Weather>('sunny');
  const [comment, setComment] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    diaryService.getAll().then((data) => {
      setDiaries(data);
    });
  }, []);

  const notifyError = (message: string) => {
    setErrorMessage(message);
    setTimeout(() => {
      setErrorMessage(null);
    }, 5000);
  };

  const addDiary = async (event: SyntheticEvent) => {
    event.preventDefault();
    try {
      const addedDiary = await diaryService.create({
        date,
        visibility,
        weather,
        comment
      });
      setDiaries(diaries.concat(addedDiary));
      setDate('');
      setComment('');
      setErrorMessage(null);
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (typeof error.response?.data === 'string') {
          notifyError(error.response.data);
        } else if (
          error.response?.data &&
          typeof error.response.data === 'object' &&
          'error' in error.response.data
        ) {
          notifyError(JSON.stringify(error.response.data.error));
        } else {
          notifyError(error.message);
        }
      } else {
        notifyError('Unknown error occurred');
      }
    }
  };

  return (
    <div>
      <h2>Add new entry</h2>
      {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}

      <form onSubmit={addDiary}>
        <div>
          date{' '}
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>

        <div>
          visibility{' '}
          {VISIBILITY_OPTIONS.map((option) => (
            <label key={option} style={{ marginRight: '8px' }}>
              <input
                type="radio"
                name="visibility"
                value={option}
                checked={visibility === option}
                onChange={() => setVisibility(option)}
              />
              {option}
            </label>
          ))}
        </div>

        <div>
          weather{' '}
          {WEATHER_OPTIONS.map((option) => (
            <label key={option} style={{ marginRight: '8px' }}>
              <input
                type="radio"
                name="weather"
                value={option}
                checked={weather === option}
                onChange={() => setWeather(option)}
              />
              {option}
            </label>
          ))}
        </div>

        <div>
          comment{' '}
          <input
            value={comment}
            onChange={(event) => setComment(event.target.value)}
          />
        </div>

        <button type="submit">add</button>
      </form>

      <h2>Diary entries</h2>
      {diaries.map((diary) => (
        <div key={diary.id}>
          <h3>{diary.date}</h3>
          <div>visibility: {diary.visibility}</div>
          <div>weather: {diary.weather}</div>
          {diary.comment && <div>comment: {diary.comment}</div>}
        </div>
      ))}
    </div>
  );
};

export default App;