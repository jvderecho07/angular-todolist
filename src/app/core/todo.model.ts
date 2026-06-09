export type Priority   = 'low' | 'medium' | 'high';
export type FilterType = 'all' | 'active' | 'done';
export type SortType   = 'newest' | 'oldest' | 'date' | 'priority';
export type TaskStatus = 'upcoming' | 'present' | 'overdue' | 'done';

export interface TodoItem {
  id:        number;
  task:      string;
  date:      string;
  priority:  Priority;
  imageUrl:  string;
  done:      boolean;
  createdAt: number;
}

export const PRIORITY_WEIGHT: Record<Priority, number> = {
  high: 0, medium: 1, low: 2
};
