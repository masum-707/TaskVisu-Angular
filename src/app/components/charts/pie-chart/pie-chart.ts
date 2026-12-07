import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-pie-chart',
  imports: [BaseChartDirective],
  templateUrl: './pie-chart.html',
  styleUrl: './pie-chart.css',
})
export class PieChart {
  chartData = input.required<ChartData<'doughnut', number[], string>>();
  centerValue = input.required<number>();

  hasValues = computed(() => this.chartData().datasets[0]?.data.some((value) => value > 0) ?? false);

  chartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: { display: false },
      tooltip: { enabled: true },
    },
  };
}
