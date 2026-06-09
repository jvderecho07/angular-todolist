import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  templateUrl: './stat-card.component.html',
  styleUrls: ['./stat-card.component.css']
})
export class StatCardComponent {
  @Input() label   = '';
  @Input() value   = 0;
  @Input() type: 'default' | 'active' | 'done' | 'overdue' = 'default';

  get variant(): string {
    return this.type;
  }
}
