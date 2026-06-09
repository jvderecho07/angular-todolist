import { Component, Input, Output, EventEmitter } from '@angular/core';
import { TodoItem, TaskStatus } from '../../core/todo.model';

@Component({
  selector: 'app-task-card',
  templateUrl: './task-card.component.html',
  styleUrls: ['./task-card.component.css']
})
export class TaskCardComponent {
  @Input()  todo!: TodoItem;
  @Input()  status: TaskStatus = 'upcoming';
  @Output() toggle = new EventEmitter<TodoItem>();
  @Output() edit   = new EventEmitter<TodoItem>();
  @Output() delete = new EventEmitter<number>();

  onToggle(): void {
    this.toggle.emit(this.todo);
  }

  onEdit(): void {
    this.edit.emit(this.todo);
  }

  onDelete(): void {
    this.delete.emit(this.todo.id);
  }
}
