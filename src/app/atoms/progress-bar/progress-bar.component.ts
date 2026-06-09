import { Component, Input } from '@angular/core';
import { TaskStatus, Priority } from '../../core/todo.model';

@Component({
  selector: 'app-progress-bar',
  templateUrl: './progress-bar.component.html',
  styleUrls: ['./progress-bar.component.css']
})
export class ProgressBarComponent {
  @Input() status: TaskStatus = 'upcoming';
  @Input() priority: Priority = 'medium';
  @Input() done: boolean = false;

  get width(): string {
    if (this.done) return '100%';
    if (this.status === 'overdue') return '100%';
    if (this.status === 'present') return '66%';
    // upcoming
    if (this.priority === 'high') return '45%';
    if (this.priority === 'medium') return '25%';
    return '10%'; // low
  }

  get label(): string {
    const map: Record<TaskStatus, string> = {
      upcoming: 'Upcoming',
      present:  'Today',
      overdue:  'Overdue',
      done:     'Done'
    };
    return map[this.status];
  }
}
