import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Chart, ChartData, registerables } from 'chart.js';
import { ApiService } from '../../services/api-service/api-service';
import { Sidebar } from '../../services/sidebar-service/sidebar';
import { PieChart } from '../../components/charts/pie-chart/pie-chart';
import { DashboardOverview } from '../../models/dashboard.model';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  imports: [FormsModule, PieChart],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly apiService = inject(ApiService);
  readonly sidebarService = inject(Sidebar);

  readonly overview = signal<DashboardOverview | null>(null);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');
  readonly searchTerm = signal('');
  readonly start = signal('');
  readonly end = signal('');

  readonly allTasks = computed(() => this.overview()?.allTasks ?? 0);
  readonly overDueTasks = computed(() => this.overview()?.overDueTasks ?? 0);
  readonly ongoingTasks = computed(() => this.overview()?.ongoingTasks ?? 0);
  readonly priorities = computed(() => this.overview()?.taskPriorities?.ALL ?? []);
  readonly priorityTotal = computed(() =>
    this.priorities().reduce((total, priority) => total + priority.value, 0),
  );
  readonly teams = computed(() => this.overview()?.teamTasks ?? []);
  readonly projects = computed(() => this.overview()?.ongoingProjects ?? []);
  readonly filteredTasks = computed(() => {
    const query = this.searchTerm().trim().toLocaleLowerCase();
    const tasks = this.overview()?.currentMonthTasks ?? [];

    if (!query) return tasks;

    return tasks.filter((task) =>
      [
        task.name,
        task.custom_id,
        task.responsible?.name,
        task.task_priority?.name,
        task.task_priority?.custom_id,
      ]
        .filter(Boolean)
        .some((value) => value!.toLocaleLowerCase().includes(query)),
    );
  });
  readonly priorityChartData = computed<ChartData<'doughnut', number[], string>>(() => ({
    labels: this.priorities().map((priority) => priority.category),
    datasets: [
      {
        data: this.priorities().map((priority) => priority.value),
        backgroundColor: this.priorities().map((priority) => this.normalizeColor(priority.color)),
        borderWidth: 0,
        hoverOffset: 4,
      },
    ],
  }));
  constructor() {
    const today = new Date();
    this.start.set(this.toInputDate(new Date(today.getFullYear(), today.getMonth(), 1)));
    this.end.set(this.toInputDate(new Date(today.getFullYear(), today.getMonth() + 1, 0)));
    void this.loadOverview(this.start(), this.end());
  }

  async handleOverview(): Promise<void> {
    if (!this.start() || !this.end()) {
      this.errorMessage.set('Choose both a start date and an end date.');
      return;
    }

    if (this.start() > this.end()) {
      this.errorMessage.set('The start date must be on or before the end date.');
      return;
    }

    await this.loadOverview(this.start(), this.end());
  }

  priorityClass(priority: string | null | undefined): string {
    switch (priority?.trim().toLocaleLowerCase()) {
      case 'urgent':
        return 'priority-pill--urgent';
      case 'high':
        return 'priority-pill--high';
      case 'medium':
        return 'priority-pill--medium';
      case 'low':
        return 'priority-pill--low';
      case 'standard':
        return 'priority-pill--standard';
      default:
        return 'priority-pill--default';
    }
  }

  normalizeColor(color: string): string {
    return color.startsWith('#') ? color : `#${color}`;
  }

  progressValue(value: number | null | undefined): number {
    return Math.min(100, Math.max(0, Number(value) || 0));
  }

  formatDate(value: string | null | undefined): string {
    if (!value) return '—';

    const [year, month, day] = value.slice(0, 10).split('-').map(Number);
    if (!year || !month || !day) return value;

    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(year, month - 1, day));
  }

  isPastDue(end: string | null | undefined, completion: number | null | undefined): boolean {
    if (!end || this.progressValue(completion) >= 100) return false;

    const [year, month, day] = end.slice(0, 10).split('-').map(Number);
    if (!year || !month || !day) return false;

    const dueDate = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dueDate < today;
  }

  private async loadOverview(startDate?: string, endDate?: string): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      const overview = startDate && endDate
        ? await this.apiService.getTaskOverview(startDate, endDate)
        : await this.apiService.getTaskOverview();
      this.overview.set(overview);
    } catch (error) {
      this.errorMessage.set(
        error instanceof Error ? error.message : 'Unable to load dashboard data. Please try again.',
      );
    } finally {
      this.isLoading.set(false);
    }
  }

  private toInputDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
