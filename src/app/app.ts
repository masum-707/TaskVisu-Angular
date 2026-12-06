import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LoginComponent } from './components/login-component/login-component';
import { NavbarComponent } from './components/navbar-component/navbar-component';
import { ConfirmDialogComponent } from './components/confirm-component/confirm-dialog-component';
import { TaskComponent } from './components/task-component/task-component';
import { TaskForm } from './components/task-form/task-form';
import { ToastService } from './services/toast-service/toast-service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, TaskForm, ConfirmDialogComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('TaskVisu');
  toastService = inject(ToastService);
}
