import { NgModule }      from '@angular/core';
import { CommonModule }  from '@angular/common';
import { FormsModule }   from '@angular/forms';
import { RouterModule }  from '@angular/router';

import { StatCardComponent }    from '../atoms/stat-card/stat-card.component';
import { ProgressBarComponent } from '../atoms/progress-bar/progress-bar.component';
import { BadgeComponent }       from '../atoms/badge/badge.component';

@NgModule({
  declarations: [
    StatCardComponent,
    ProgressBarComponent,
    BadgeComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule
  ],
  exports: [
    CommonModule,
    FormsModule,
    RouterModule,
    StatCardComponent,
    ProgressBarComponent,
    BadgeComponent
  ]
})
export class SharedModule {}
