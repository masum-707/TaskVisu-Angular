export interface DashboardTask {
  id: number;
  custom_id?: string | null;
  name?: string | null;
  responsible?: { name?: string | null } | null;
  task_priority?: { name?: string | null; custom_id?: string | null } | null;
  end?: string | null;
  completion?: number | null;
}

export interface TaskPrioritySummary {
  value: number;
  category: string;
  color: string;
}

export interface TeamTaskSummary {
  id: number;
  count: number;
  totalCount: number;
  name: string;
}

export interface OngoingProjectSummary {
  id: number;
  custom_id: string;
  name: string;
  end: string | null;
  completion: number;
  task_count: number;
  total_task_count: number;
  leader?: { name?: string | null } | null;
}

export interface DashboardOverview {
  allTasks: number;
  overDueTasks: number;
  ongoingTasks: number;
  taskPriorities: {
    ALL: TaskPrioritySummary[];
    ONGOING: TaskPrioritySummary[];
    OVERDUE: TaskPrioritySummary[];
  };
  currentMonthTasks: DashboardTask[];
  ongoingProjects: OngoingProjectSummary[];
  teamTasks: TeamTaskSummary[];
}
