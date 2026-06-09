import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { TodoItem, Priority } from '../../core/todo.model';

export interface TaskFormValue {
  task:     string;
  date:     string;
  priority: Priority;
  imageUrl: string;
}

@Component({
  selector: 'app-task-form',
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.css']
})
export class TaskFormComponent implements OnChanges {
  @Input()  editItem: TodoItem | null = null;
  @Output() submitted = new EventEmitter<TaskFormValue>();
  @Output() cancelled = new EventEmitter<void>();

  task      = '';
  date      = this.todayISO();
  priority: Priority = 'medium';
  imageUrl  = '';
  imagePreview = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['editItem']) {
      if (this.editItem) {
        this.task         = this.editItem.task;
        this.date         = this.editItem.date;
        this.priority     = this.editItem.priority;
        this.imageUrl     = this.editItem.imageUrl;
        this.imagePreview = this.editItem.imageUrl;
      } else {
        this.reset();
      }
    }
  }

  onUrlChange(url: string): void {
    this.imagePreview = url;
  }

  submit(): void {
    if (!this.task.trim()) return;
    this.submitted.emit({
      task:     this.task.trim(),
      date:     this.date,
      priority: this.priority,
      imageUrl: this.imageUrl
    });
    if (!this.editItem) this.reset();
  }

  cancel(): void {
    this.cancelled.emit();
    this.reset();
  }

  private reset(): void {
    this.task         = '';
    this.date         = this.todayISO();
    this.priority     = 'medium';
    this.imageUrl     = '';
    this.imagePreview = '';
  }

  private todayISO(): string {
    return new Date().toISOString().split('T')[0];
  }
}
