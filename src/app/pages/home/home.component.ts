import { Component, OnInit } from '@angular/core';
import { TodoService } from '../../core/todo.service';
import { AuthService } from '../../core/auth.service';
import { TodoItem, FilterType, SortType, TaskStatus, Priority } from '../../core/todo.model';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {

  filter: FilterType = 'all';
  sort: SortType     = 'newest';
  search             = '';

  taskName      = '';
  taskDate      = '';
  taskPriority: Priority = 'medium';
  taskImageUrl  = '';
  previewUrl    = '';

  editingTask: TodoItem | null = null;

  constructor(public todoService: TodoService, private auth: AuthService) {}

  async ngOnInit(): Promise<void> {
    this.taskDate = this.todayISO();
    await this.todoService.load();
  }

  get userEmail(): string { return this.auth.email; }

  signOut(): void { this.auth.signOut(); }

  get filteredTodos(): TodoItem[] {
    return this.todoService.getFiltered(this.filter, this.sort, this.search);
  }

  get totalCount():   number { return this.todoService.totalCount; }
  get activeCount():  number { return this.todoService.activeCount; }
  get doneCount():    number { return this.todoService.doneCount; }
  get overdueCount(): number { return this.todoService.overdueCount; }

  get todayLabel(): string {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
  }

  updatePreview(url: string): void {
    this.previewUrl = url;
  }

  async addOrUpdateTask(): Promise<void> {
    if (!this.taskName.trim()) return;

    if (this.editingTask) {
      await this.todoService.update({
        ...this.editingTask,
        task:     this.taskName.trim(),
        date:     this.taskDate,
        priority: this.taskPriority,
        imageUrl: this.taskImageUrl
      });
      this.editingTask = null;
    } else {
      await this.todoService.add({
        task:      this.taskName.trim(),
        date:      this.taskDate,
        priority:  this.taskPriority,
        imageUrl:  this.taskImageUrl,
        done:      false,
        createdAt: Date.now()
      });
    }
    this.resetForm();
  }

  editTask(todo: TodoItem): void {
    this.editingTask  = { ...todo };
    this.taskName     = todo.task;
    this.taskDate     = todo.date;
    this.taskPriority = todo.priority;
    this.taskImageUrl = todo.imageUrl;
    this.previewUrl   = todo.imageUrl;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEdit(): void {
    this.editingTask = null;
    this.resetForm();
  }

  async onToggle(todo: TodoItem): Promise<void> {
    await this.todoService.toggleDone(todo);
  }

  async onDelete(id: number): Promise<void> {
    await this.todoService.delete(id);
  }

  getStatus(todo: TodoItem): TaskStatus {
    return this.todoService.getStatus(todo);
  }

  clearImage(todo: TodoItem): void {
    todo.imageUrl = '';
  }

  private resetForm(): void {
    this.taskName     = '';
    this.taskDate     = this.todayISO();
    this.taskPriority = 'medium';
    this.taskImageUrl = '';
    this.previewUrl   = '';
  }

  private todayISO(): string {
    return new Date().toISOString().split('T')[0];
  }
}
