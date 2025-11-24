
export interface CharacterStats {
  strength: number;
  intelligence: number;
  creativity: number;
  charisma: number;
  luck: number;
}

export interface Skill {
  name: string;
  power: number; // 0-100 or higher
  description?: string;
}

export interface CharacterData {
  name: string;
  title: string;
  world: string; // New field for World View summary
  description: string; // Visual description for image gen
  backstory: string;
  stats: CharacterStats;
  skills: Skill[]; 
}

export interface GeneratedCharacter extends CharacterData {
  imageUrl?: string;
}

export interface FormData {
  worldView: string;
  protagonist: string;
  enemy: string;
  appearance: string; 
}

export interface BattleResult {
  log: string;
  winner: 'left' | 'right' | 'draw';
}
