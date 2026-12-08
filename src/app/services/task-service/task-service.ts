import { inject, Injectable, signal } from '@angular/core';
import { task, Task } from '../../models/task.model';
import { ApiService } from '../api-service/api-service';
import { FormService } from '../form-service/form';
import { Router } from '@angular/router';
import { ConfirmService } from '../confirm-service/confirm-service';
import { ToastService } from '../toast-service/toast-service';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  formService = inject(FormService);
  confirm = inject(ConfirmService);
  toastService = inject(ToastService);
  router = inject(Router);
  existingTaskById = signal<any>({});

  totalTasks = signal(0);
  taskList = signal<Task<task>[]>([]);

  taskApiService = inject(ApiService);
  page = signal<number>(1);
  userid = signal('');
  text = signal<string>('');
  sortType = signal<string>('');
  sortBy = signal<string>('');

  task = signal<Partial<task>>({
    name: null,
    description_plain: null,
    is_active: null,
    completion: null,
    user_id_responsible: null,
    start: null,
    end: null,
    'task-priority': null,
  });

  refresh() {
    if (this.page() !== 1 || this.text() !== '' || this.sortBy() !== '' || this.sortType() !== '') {
      this.page.set(1);
      this.text.set('');
      this.sortBy.set('');
      this.sortType.set('');
      this.getTask(this.page(), this.userid(), this.sortType(), this.sortBy());
    }
    return;
  }

  async getTask(page: number, id = '', text: string, sortType = '', sortBy = '') {
    try {
      const result$ = await this.taskApiService.getTaskService(page, id, text, sortType, sortBy);
      result$.subscribe({
        next: (data: any) => {
          this.totalTasks.set(data.total ?? 0);
          this.taskList.set(data.data.map((task: task) => new Task(task)) ?? []);
        },
      });

      // this.totalTasks.set(result.total ?? 0);
      // this.taskList.set(result.data.map((task: task) => new Task(task)) ?? []);
    } catch (error) {
      console.log(error);
    }
  }

  async handleTaskAction(event: MouseEvent): Promise<void> {
    event.preventDefault();
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }

    const row = target.closest('tr');
    if (!row) return;

    const taskId = this.taskList()[row.sectionRowIndex]?.id;
    if (taskId === undefined) return;

    const deleteBtn = target.closest('.delete-btn');
    if (deleteBtn) {
      const confirmed = await this.confirm.ask('Are you sure you want to delete this task?');
       if (confirmed) {
         this.deleteTask(taskId);
         const row = deleteBtn.closest('tr');
         row?.remove();
       }
      return;
    }
    this.updateTask(taskId);
  }

  deleteTask(taskId: any) {
    try {
      void this.taskApiService
        .deleteTask(taskId)
        .then(() => this.toastService.show('Task deleted successfully'))
        .catch((error) => console.error('Failed to delete task', error));
      // console.log(`successfully delete task ,Task Id`, taskId);
    } catch (e) {
      // console.log(`failed to delete task`, e);
    }
  }
  async updateTask(taskId: any) {
    const existingTask = await this.taskApiService.existingTask(taskId);
    this.existingTaskById.set(existingTask);
    this.formService.createtask.set(false);
    this.task.update((task) => (task = { ...this.task(), ...this.existingTaskById() }));
    this.formService.formStatus.set(true);
    // this.taskApiService.updateExistingTask(taskId, this.task());
  }
}
