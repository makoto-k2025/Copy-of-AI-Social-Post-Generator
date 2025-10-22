
export interface GeneratedPost {
  post: string;
  intent: string;
}

export type Difficulty = 1 | 2 | 3 | 4 | 5;

export interface GeneratePostsParams {
  topic: string;
  minLength: number;
  maxLength: number;
  difficulty: Difficulty;
  isThinkingMode: boolean;
}
