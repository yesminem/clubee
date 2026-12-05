// Named ClubEvent (not Event) to avoid a clash with the browser's built-in DOM Event type
export type Category = 'Workshop' | 'Hackathon' | 'Conférence' | 'Sortie' | 'Compétition';

export const CATEGORIES: Category[] = ['Workshop', 'Hackathon', 'Conférence', 'Sortie', 'Compétition'];

export interface ClubEvent {
  id: string; // json-server v1 generates string ids
  title: string;
  description: string;
  clubId: string;
  category: Category;
  date: string; // ISO date, e.g. "2027-01-16"
  location: string;
  capacity: number;
  registered: number;
  image: string;
}
