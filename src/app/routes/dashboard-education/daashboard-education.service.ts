import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class DaashboardEducationService {
  getCharts() {
    return [
      {
        chart: {
          type: 'area',
          height: 350,
          toolbar: { show: false },
        },
        colors: ['#007bff', '#28a745'],
        dataLabels: { enabled: false },
        stroke: {
          curve: 'smooth',
        },
        series: [
          {
            name: 'Total Revenue',
            data: [30, 40, 35, 50, 49, 60, 70],
          },
          {
            name: 'Total Student',
            data: [20, 30, 45, 32, 34, 52, 41],
          },
        ],
        xaxis: {
          categories: ['19:00', '20:00', '21:00', '22:00', '23:00', '24 Nov', '01:00'],
        },
        fill: {
          type: 'gradient',
          gradient: {
            shadeIntensity: 1,
            opacityFrom: 0.4,
            opacityTo: 0.1,
            stops: [0, 90, 100],
          },
        },
        legend: {
          position: 'top',
          horizontalAlign: 'right',
        },
      },
    ];
  }
}
