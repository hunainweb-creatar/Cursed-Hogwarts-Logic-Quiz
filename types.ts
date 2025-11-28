export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type GameState = 'MENU' | 'LOADING' | 'PLAYING' | 'GAME_OVER' | 'VICTORY';

export interface Question {
  id: string;
  scenario: string;
  question: string;
  options: string[];
  correctAnswerIndex: number; // 0-3
  explanation: string;
}

export interface QuizConfig {
  difficulty: Difficulty;
  timeLimit: number; // in seconds
}

export const DIFFICULTY_CONFIG: Record<Difficulty, number> = {
  'Easy': 60,   // 60 seconds per question
  'Medium': 45, // 45 seconds
  'Hard': 30    // 30 seconds
};