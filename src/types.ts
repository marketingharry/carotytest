export type Difficulty = 'easy' | 'medium' | 'hard';

export type Task = {
  id: string;
  name: string;
  difficulty: Difficulty;
  unlockedMinutes: number;
  completed: boolean;
};
