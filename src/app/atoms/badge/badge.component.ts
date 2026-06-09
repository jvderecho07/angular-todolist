import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-badge',
  templateUrl: './badge.component.html',
  styleUrls: ['./badge.component.css']
})
export class BadgeComponent {
  @Input() variant: 'low' | 'medium' | 'high' | 'overdue' | 'present' | 'upcoming' = 'low';
  @Input() label = '';
}
