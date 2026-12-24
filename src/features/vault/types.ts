export interface Theme {
  id: string;
  hex: string;
  bg: string;
  accent: string;
  text: string;
  border: string;
  focus: string;
  gradient: string;
  btn: string;
  glow: string;
  titleGradient: string;
  nebula: string;
}

export type Difficulty = "EASY" | "MEDIUM" | "HARD";
export type Category = "FITNESS" | "STUDY";

export interface Quest {
  id: string;
  goal: string;
  penalty: string;
  room_code: string;
  is_claimed: boolean;
  claimed_by?: string;
  claimant_avatar?: string;
  created_at: string;
  difficulty?: Difficulty;
  category?: Category;
  expires_at?: string;
  points?: number;
  duo_partner?: string;
  reactions?: Record<string, string[]>;
  comments?: Comment[];
  is_archived?: boolean;
  partner_confirmed?: boolean;
}

export interface Comment {
  id: string;
  author: string;
  avatar: string;
  text: string;
  created_at: string;
}
