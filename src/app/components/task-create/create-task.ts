import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormService } from '../../services/form-service/form';
import { TaskService } from '../../services/task-service/task-service';
import { Sidebar } from '../../services/sidebar-service/sidebar';

@Component({
  selector: 'app-create-task',
  templateUrl: './create-task.html',
  styleUrl: './create-task.css',
})
export class CreateTask implements OnInit, OnDestroy {
  taskForm = inject(FormService);
  taskService = inject(TaskService);
  public readonly sidebarService = inject(Sidebar);

  ngOnInit(): void {
    this.taskService.existingTaskById.set({});
    this.taskForm.createtask.set(true);
    this.taskForm.formStatus.set(false);
  }

  openForm(): void {
    this.taskService.existingTaskById.set({});
    this.taskForm.createtask.set(true);
    this.taskForm.formStatus.set(true);
  }

  ngOnDestroy(): void {
    this.taskForm.createtask.set(false);
    this.taskForm.formStatus.set(false);
  }
}
