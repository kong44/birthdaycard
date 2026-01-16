
export interface BirthdayCardData {
  recipientName: string;
  age: string;
  relationship: string;
  interests: string;
  vibe: 'heartfelt' | 'funny' | 'epic' | 'poetic';
  generatedMessage?: string;
  generatedImageUrl?: string;
  voiceUrl?: string;
}

export interface Memory {
  id: string;
  imageUrl: string;
  caption: string;
  date: string;
}

export interface AppState {
  view: 'setup' | 'card' | 'memories';
  cardData: BirthdayCardData | null;
  memories: Memory[];
  isGenerating: boolean;
}
