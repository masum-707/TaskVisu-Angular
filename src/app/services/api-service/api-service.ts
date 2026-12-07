import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { config } from '../../config/config';
import { firstValueFrom, Observable, of } from 'rxjs';
import { task } from '../../models/task.model';
import { DashboardOverview } from '../../models/dashboard.model';
import { AuthService } from '../auth-service/auth-service';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  apiService = inject(HttpClient);
  authService = inject(AuthService);
  get headers(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.authService.token}`,
    });
  }
  private now = new Date();

  current = this.now.toLocaleDateString('en-CA');
  startDate = new Date(this.now.getFullYear(), this.now.getMonth(), 1).toLocaleDateString('en-CA');
  endDate = new Date(this.now.getFullYear(), this.now.getMonth() + 1, 0).toLocaleDateString(
    'en-CA',
  );

  async loginService(data: any): Promise<any> {
    try {
      const response = await firstValueFrom(this.apiService.post(`${config.baseURL}login`, data));
      return response;
    } catch (e) {
      throw new Error(`Wrong username or password`);
    }
  }

  async getTaskOverview(
    startDate = this.startDate,
    endDate = this.endDate,
  ): Promise<DashboardOverview> {
    const response = await firstValueFrom(
      this.apiService.get<DashboardOverview>(
        `${config.baseURL}task-visu/overview?current_date=${this.current}&responsible_id=${this.authService.userInfo.id}&start_date=${startDate}&end_date=${endDate}`,
        { headers: this.headers },
      ),
    );
    // console.log(response);
    return response;
  }

  async getTaskService(
    page: number,
    id = '',
    text = '',
    sortType = '',
    sortBy = '',
  ): Promise<Observable<any>> {
    try {
      let skip = (page - 1) * config.pageSize;
      let url = `${config.baseURL}task-visu/tasks?&is_active=true&completion_lt=100&top=${config.pageSize}&skip=${skip}&`;
      if (id && this.authService.subResponsible())
        url += `sub_responsible_id[]=${id}&exclude_responsible_id[]=${id}&`;
      if (id && this.authService.myTask()) url += `responsible_id[]=${id}&`;
      if (text) url += `search=${text}&`;
      if (sortType) url += `sort_order=${sortType}&`;
      if (sortBy) url += `sort_by=${sortBy}&`;
      const response = this.apiService.get<any>(`${url}permission=TASKVISU_SUPERADMIN`, {
        headers: this.headers,
      });

      return response;
    } catch (e) {
      // console.log(`Failed to get task`);
      // throw new Error('Failed ,task not avaiable');
      return of([]);
    }
  }

  async createTask(task: any): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.apiService.post<task>(`${config.baseURL}task-visu/tasks`, task, {
          headers: this.headers,
        }),
      );
      return response;
    } catch (e) {
      // console.log(`failed to create new task`, e);
      throw e;
    }
  }

  async deleteTask(id: number): Promise<any> {
    const response = await firstValueFrom(
      this.apiService.delete(`${config.baseURL}task-visu/tasks/${id}`, {
        headers: this.headers,
      }),
    );
    return response;
  }

  async existingTask(id: number) {
    const response = await firstValueFrom(
      this.apiService.get(`${config.baseURL}task-visu/tasks/${id}`, {
        headers: this.headers,
      }),
    );
    return response;
  }

  async updateExistingTask(id: number, updateTask: Partial<task>) {
    const response = await firstValueFrom(
      this.apiService.patch(`${config.baseURL}task-visu/tasks/${id}`, updateTask, {
        headers: this.headers,
      }),
    );
    return response;
  }

  async existingUserAndTaskPriority(): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.apiService.get(
          `${config.baseURL}task-visu/tasks/populated?expand[]=Users&expand[]=TaskPriority`,
          {
            headers: this.headers,
          },
        ),
      );
      return response;
    } catch (e) {
      // console.log('Failed to get existing user and task priority', e);
      throw new Error('Failed to get existing user and task priority');
    }
  }
}
