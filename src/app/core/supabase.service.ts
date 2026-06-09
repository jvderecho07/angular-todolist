import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { TodoItem } from './todo.model';

interface TodoRow {
  id:         number;
  user_id:    string;
  task:       string;
  date:       string;
  priority:   string;
  image_url:  string;
  done:       boolean;
  created_at: number;
}

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  private sb: SupabaseClient;
  private readonly TABLE = 'todos';

  constructor() {
    this.sb = createClient(environment.supabaseUrl, environment.supabaseKey);
  }

  /* ── Get current user id synchronously from session ── */
  private _userId: string | null = null;

  /** Call this after login to cache the user id */
  cacheUserId(id: string): void {
    this._userId = id;
  }

  clearUserId(): void {
    this._userId = null;
  }

  private toItem(row: TodoRow): TodoItem {
    return {
      id:        row.id,
      task:      row.task,
      date:      row.date,
      priority:  row.priority as TodoItem['priority'],
      imageUrl:  row.image_url ?? '',
      done:      row.done,
      createdAt: row.created_at
    };
  }

  private toRow(item: Omit<TodoItem, 'id'>, userId: string) {
    return {
      user_id:    userId,
      task:       item.task,
      date:       item.date,
      priority:   item.priority,
      image_url:  item.imageUrl,
      done:       item.done,
      created_at: item.createdAt
    };
  }

  /* ── Todo CRUD ── */

  async getAll(): Promise<TodoItem[]> {
    const { data, error } = await this.sb
      .from(this.TABLE)
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      console.error('Supabase getAll:', error.message);
      return [];
    }
    return (data as TodoRow[]).map(r => this.toItem(r));
  }

  async insert(item: Omit<TodoItem, 'id'>): Promise<TodoItem | null> {
    // Get user id — use cached or fetch fresh
    if (!this._userId) {
      const { data } = await this.sb.auth.getUser();
      this._userId = data.user?.id ?? null;
    }

    if (!this._userId) {
      console.error('Supabase insert: no user logged in');
      return null;
    }

    const { data, error } = await this.sb
      .from(this.TABLE)
      .insert(this.toRow(item, this._userId))
      .select()
      .single();

    if (error) {
      console.error('Supabase insert:', error.message, error.details, error.hint);
      return null;
    }
    return this.toItem(data as TodoRow);
  }

  async update(item: TodoItem): Promise<boolean> {
    if (!this._userId) {
      const { data } = await this.sb.auth.getUser();
      this._userId = data.user?.id ?? null;
    }

    if (!this._userId) return false;

    const { error } = await this.sb
      .from(this.TABLE)
      .update({
        task:       item.task,
        date:       item.date,
        priority:   item.priority,
        image_url:  item.imageUrl,
        done:       item.done,
        created_at: item.createdAt
      })
      .eq('id', item.id)
      .eq('user_id', this._userId);

    if (error) {
      console.error('Supabase update:', error.message);
      return false;
    }
    return true;
  }

  async delete(id: number): Promise<boolean> {
    if (!this._userId) {
      const { data } = await this.sb.auth.getUser();
      this._userId = data.user?.id ?? null;
    }

    const { error } = await this.sb
      .from(this.TABLE)
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Supabase delete:', error.message);
      return false;
    }
    return true;
  }

  /* ── Auth ── */
  async signIn(email: string, password: string) {
    const result = await this.sb.auth.signInWithPassword({ email, password });
    if (result.data.user) {
      this._userId = result.data.user.id;
    }
    return result;
  }

  async signUp(email: string, password: string) {
    const result = await this.sb.auth.signUp({ email, password });
    if (result.data.user) {
      this._userId = result.data.user.id;
    }
    return result;
  }

  async signOut() {
    this._userId = null;
    return this.sb.auth.signOut();
  }

  async getSession() {
    const result = await this.sb.auth.getSession();
    if (result.data.session?.user) {
      this._userId = result.data.session.user.id;
    }
    return result;
  }

  async getUserId(): Promise<string | null> {
    if (this._userId) return this._userId;
    const { data } = await this.sb.auth.getUser();
    this._userId = data.user?.id ?? null;
    return this._userId;
  }
}
