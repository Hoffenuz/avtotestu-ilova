import AsyncStorage from '@react-native-async-storage/async-storage';

// Single key for storage
const USER_DATA_KEY = 'user_data_v1';

export interface TestHistoryItem {
  date: string; // ISO string
  score: number; // percentage 0-100
}

export interface UserData {
  username?: string;
  totalTestsTaken: number;
  totalCorrectAnswers: number;
  totalWrongAnswers: number;
  averageScore: number;
  testHistory: TestHistoryItem[];
}

const DEFAULT_DATA: UserData = {
  username: undefined,
  totalTestsTaken: 0,
  totalCorrectAnswers: 0,
  totalWrongAnswers: 0,
  averageScore: 0,
  testHistory: [],
};

export async function loadData(): Promise<UserData> {
  try {
    const raw = await AsyncStorage.getItem(USER_DATA_KEY);
    if (!raw) return DEFAULT_DATA;
    const parsed = JSON.parse(raw) as UserData;
    // basic validation
    return { ...DEFAULT_DATA, ...parsed };
  } catch (e) {
    console.warn('storage.loadData error', e);
    return DEFAULT_DATA;
  }
}

export async function saveData(data: UserData): Promise<void> {
  try {
    await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('storage.saveData error', e);
  }
}

// updateStatistics - merges new test result into stored stats
export async function updateStatistics(correct: number, incorrect: number, timeSpentSeconds: number, dateIso?: string): Promise<UserData> {
  const prev = await loadData();
  const totalTestsTaken = prev.totalTestsTaken + 1;
  const totalCorrectAnswers = prev.totalCorrectAnswers + correct;
  const totalWrongAnswers = prev.totalWrongAnswers + incorrect;
  const score = Math.round((correct / Math.max(1, correct + incorrect)) * 100);
  const testHistoryItem: TestHistoryItem = {
    date: dateIso || new Date().toISOString(),
    score,
  };
  const testHistory = [testHistoryItem, ...prev.testHistory].slice(0, 200); // keep last 200
  // recalc averageScore across tests (simple average of history)
  const avg =
    testHistory.length > 0
      ? Math.round(testHistory.reduce((s, it) => s + it.score, 0) / testHistory.length)
      : 0;

  const next: UserData = {
    ...prev,
    totalTestsTaken,
    totalCorrectAnswers,
    totalWrongAnswers,
    averageScore: avg,
    testHistory,
  };

  await saveData(next);
  return next;
}

export async function resetData(): Promise<void> {
  try {
    await AsyncStorage.removeItem(USER_DATA_KEY);
  } catch (e) {
    console.warn('storage.resetData error', e);
  }
}

