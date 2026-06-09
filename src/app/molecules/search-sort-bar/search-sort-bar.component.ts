import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FilterType, SortType } from '../../core/todo.model';

@Component({
  selector: 'app-search-sort-bar',
  templateUrl: './search-sort-bar.component.html',
  styleUrls: ['./search-sort-bar.component.css']
})
export class SearchSortBarComponent {
  @Input()  filter: FilterType = 'all';
  @Input()  sort:   SortType   = 'newest';
  @Input()  search  = '';
  @Input()  totalCount  = 0;
  @Input()  activeCount = 0;
  @Input()  doneCount   = 0;

  @Output() filterChange = new EventEmitter<FilterType>();
  @Output() sortChange   = new EventEmitter<SortType>();
  @Output() searchChange = new EventEmitter<string>();
}
