
export enum Emotion {
  CALM = '😌 Calm',
  HAPPY = '😊 Happy',
  SAD = '😔 Sad',
  CONFUSED = '🌫️ Confused'
}

export enum AppChoice {
  SPOTIFY = 'Spotify',
  SAAVN = 'JioSaavn',
  YOUTUBE = 'YouTube Music'
}

export enum Language {
  TELUGU = 'Telugu',
  ENGLISH = 'English',
  HINDI = 'Hindi'
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  options?: string[];
  type?: 'text' | 'music' | 'quote';
  song?: {
    title: string;
    artist: string;
    lyricsExcerpt: string;
  };
}
