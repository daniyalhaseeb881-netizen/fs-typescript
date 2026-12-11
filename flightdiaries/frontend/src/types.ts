export type Weather = 'sunny' | 'rainy' | 'cloudy' | 'windy' | 'stormy';

export type Visibility = 'great' | 'good' | 'ok' | 'poor';

export const WEATHER_OPTIONS: Weather[] = [
  'sunny',
  'rainy',
  'cloudy',
  'windy',
  'stormy'
];

export const VISIBILITY_OPTIONS: Visibility[] = [
  'great',
  'good',
  'ok',
  'poor'
];

export interface DiaryEntry {
  id: number;
  date: string;
  weather: Weather;
  visibility: Visibility;
  comment?: string;
}

export type NewDiaryEntry = Omit<DiaryEntry, 'id'>;