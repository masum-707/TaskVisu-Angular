import { Component, inject, Input } from '@angular/core';
import { Debounce } from '../../utilities/debounce';
import { TaskService } from '../../services/task-service/task-service';

@Component({
  selector: 'app-searchbar-component',
  imports: [],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.css',
})
export class SearchBar {
  @Input() compact = false;

  taskService = inject(TaskService);
  debounceSearch = new Debounce();
  searchValue = this.taskService.text();

  search = this.debounceSearch.debounce((value: string) => {
    this.taskService.text.set(value);
    this.taskService.getTask(
      this.taskService.page(),
      this.taskService.userid(),
      this.taskService.text(),
      this.taskService.sortType(),
      this.taskService.sortBy(),
    );
  }, 500);

  onTyping(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    this.searchValue = event.target.value;
    this.search(this.searchValue);
  }

  clearSearch(): void {
    this.searchValue = '';
    this.taskService.text.set('');
    this.search('');
  }
}
