export interface TimelineEvent {
  id: string;
  timeLabel: string; // e.g., "July 1969" or "Spring 300 BC"
  title: string;
  description: string;
}

export interface HistoricalFigure {
  name: string;
  role: string;
  avatarUrl: string;
  status: 'online' | 'simulating';
  gender?: 'male' | 'female' | 'unknown';
}

export interface TemporalCoordinate {
  year: string; // e.g., "1969", "300 BC", "79 AD"
  era: string; // e.g., "Late 20th Century", "Classical Antiquity", "Roman Empire"
  location: string; // e.g., "Cape Canaveral, USA" or "Athens, Greece"
  title: string; // e.g., "The Apollo 11 Moon Landing" or "The Rise of Hellenistic Culture"
  description: string;
  imageUrl: string;
  stabilityIndex: number; // 80-99
  funFact: string;
  aiAnalystQuote: string;
  historicalFigures: HistoricalFigure[];
  timelineEvents: TimelineEvent[];
  isCached?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'figure';
  text: string;
  timestamp: string;
}
