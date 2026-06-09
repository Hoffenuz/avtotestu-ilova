// Utility to load and shuffle questions, and provide a static image map for Expo
import questionsData from '../../assets/700.json';
import { rasmlarImages } from '../../utils/rasmlarImages';

type Option = { id: number; text: string; is_correct: boolean };
type LanguageContent = { text: string; options: Option[] };
export type Question = {
  task_info: { global_id: string; ticket_num: number; order: number };
  media_url: string;
  content: {
    uz_lat: LanguageContent;
    uz_cyr: LanguageContent;
    ru: LanguageContent;
  };
};

function shuffleInPlace<T>(a: T[]): T[] {
  const arr = a.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getImageSource(mediaUrl: string | null | undefined) {
  if (!mediaUrl) return null;
  const key = mediaUrl.replace('.webp', '');
  return rasmlarImages[key] || null;
}

export function getTestSession(language: 'uz_lat' | 'uz_cyr' | 'ru', count: number) {
  const allQuestions = questionsData as Question[];
  const shuffled = shuffleInPlace(allQuestions);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export default {
  getTestSession,
  getImageSource,
};

