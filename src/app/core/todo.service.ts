import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { TodoItem, PRIORITY_WEIGHT, FilterType, SortType, TaskStatus } from './todo.model';

@Injectable({ providedIn: 'root' })
export class TodoService {
  todos:   TodoItem[] = [];
  loading  = false;
  errorMsg = '';
  private nextId = 1;

  constructor(private supa: SupabaseService) {}

  /* ─────────────────────────────── LOAD ─────────────────────────────── */
  async load(): Promise<void> {
    this.loading  = true;
    this.errorMsg = '';
    try {
      const rows = await this.supa.getAll();
      if (rows.length > 0 || this.todos.length === 0) {
        this.todos = rows;
      }
    } catch (e) {
      console.error('load failed, falling back to localStorage', e);
      this.todos = this.localLoad();
    }
    this.loading = false;
  }

  /* ─────────────────────────────── ADD ──────────────────────────────── */
  async add(draft: Omit<TodoItem, 'id'>): Promise<boolean> {
    this.errorMsg = '';
    this.loading  = true;
    try {
      const created = await this.supa.insert(draft);
      if (created) {
        this.todos.unshift(created);
        this.localSave();
        this.loading = false;
        return true;
      }
      // Insert returned null — fall back to local id
      const item: TodoItem = { id: this.nextId++, ...draft };
      this.todos.unshift(item);
      this.localSave();
    } catch (e) {
      console.error('add failed', e);
      const item: TodoItem = { id: this.nextId++, ...draft };
      this.todos.unshift(item);
      this.localSave();
    }
    this.loading = false;
    return true;
  }

  /* ────────────────────────────── UPDATE ────────────────────────────── */
  async update(item: TodoItem): Promise<boolean> {
    this.errorMsg = '';
    this.loading  = true;
    try {
      await this.supa.update(item);
    } catch (e) {
      console.error('update failed', e);
    }
    const idx = this.todos.findIndex(t => t.id === item.id);
    if (idx !== -1) this.todos[idx] = { ...item };
    this.localSave();
    this.loading = false;
    return true;
  }

  /* ────────────────────────────── DELETE ────────────────────────────── */
  async delete(id: number): Promise<boolean> {
    this.errorMsg = '';
    this.loading  = true;
    try {
      await this.supa.delete(id);
    } catch (e) {
      console.error('delete failed', e);
    }
    this.todos = this.todos.filter(t => t.id !== id);
    this.localSave();
    this.loading = false;
    return true;
  }

  /* ─────────────────────────── TOGGLE DONE ──────────────────────────── */
  async toggleDone(todo: TodoItem): Promise<void> {
    todo.done = !todo.done;
    try {
      await this.supa.update(todo);
    } catch (e) {
      console.error('toggleDone failed', e);
    }
    this.localSave();
  }

  /* ────────────────────────────── STATS ─────────────────────────────── */
  get totalCount():   number { return this.todos.length; }
  get activeCount():  number { return this.todos.filter(t => !t.done).length; }
  get doneCount():    number { return this.todos.filter(t =>  t.done).length; }
  get overdueCount(): number {
    const today = this.todayISO();
    return this.todos.filter(t => !t.done && t.date < today).length;
  }

  /* ─────────────────────────── FILTER + SORT ────────────────────────── */
  getFiltered(filter: FilterType, sort: SortType, search: string): TodoItem[] {
    let list = [...this.todos];
    if (filter === 'active') list = list.filter(t => !t.done);
    if (filter === 'done')   list = list.filter(t =>  t.done);
    const q = search.trim().toLowerCase();
    if (q) list = list.filter(t => t.task.toLowerCase().includes(q));
    switch (sort) {
      case 'newest':   list.sort((a, b) => b.createdAt - a.createdAt); break;
      case 'oldest':   list.sort((a, b) => a.createdAt - b.createdAt); break;
      case 'date':     list.sort((a, b) => a.date.localeCompare(b.date)); break;
      case 'priority': list.sort((a, b) =>
        PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority]); break;
    }
    return list;
  }

  /* ─────────────────────────────── STATUS ───────────────────────────── */
  getStatus(todo: TodoItem): TaskStatus {
    if (todo.done) return 'done';
    const today = this.todayISO();
    if (todo.date < today)   return 'overdue';
    if (todo.date === today) return 'present';
    return 'upcoming';
  }

  isOverdue(todo: TodoItem): boolean {
    return this.getStatus(todo) === 'overdue';
  }

  progressWidth(todo: TodoItem): string {
    const status = this.getStatus(todo);
    if (status === 'done' || status === 'overdue') return '100%';
    if (status === 'present') return '66%';
    switch (todo.priority) {
      case 'high':   return '45%';
      case 'medium': return '25%';
      default:       return '10%';
    }
  }

  todayISO(): string {
    return new Date().toISOString().split('T')[0];
  }

  /* ─────────────────────────── LOCAL STORAGE ────────────────────────── */
  private localLoad(): TodoItem[] {
    try {
      const raw = localStorage.getItem('ng-todos-v1');
      if (!raw) return [];
      const items = JSON.parse(raw) as TodoItem[];
      this.nextId = items.reduce((m, t) => Math.max(m, t.id), 0) + 1;
      return items;
    } catch { return []; }
  }

  private localSave(): void {
    try {
      localStorage.setItem('ng-todos-v1', JSON.stringify(this.todos));
    } catch { /* quota exceeded */ }
  }
}
