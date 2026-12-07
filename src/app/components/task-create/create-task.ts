import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { TaskForm } from '../task-form/task-form';
import { FormService } from '../../services/form-service/form';
import { TaskService } from '../../services/task-service/task-service';

@Component({
  selector: 'app-create-task',
  imports: [TaskForm],
  templateUrl: './create-task.html',
})
export class CreateTask implements OnInit, OnDestroy {
  taskForm = inject(FormService);
  taskService = inject(TaskService);

  ngOnInit(): void {
    this.taskService.existingTaskById.set({});
    this.taskForm.createtask.set(true);
    this.taskForm.formStatus.set(true);
  }

  ngOnDestroy(): void {
    this.taskForm.createtask.set(false);
    this.taskForm.formStatus.set(false);
  }
}
