import { Injectable } from '@angular/core';
import { ApexOptions } from 'apexcharts';

@Injectable({
  providedIn: 'root',
})
export class DaashboardEcommerceService {
  getCharts(): ApexOptions[] {
    return [
      {
        chart: {
          height: 350,
          type: 'area',
          toolbar: {
            show: false,
          },
          zoom: {
            enabled: false,
          },
        },
        dataLabels: {
          enabled: false,
        },
        stroke: {
          curve: 'smooth',
        },
        colors: ['#007bff', '#28a745'],
        series: [
          {
            name: 'Total Orders',
            data: [30, 40, 35, 50, 49, 60, 70],
          },
          {
            name: 'Total sales',
            data: [20, 30, 45, 32, 34, 52, 41],
          },
        ],
        xaxis: {
          type: 'datetime',
          categories: [
            '2019-11-24T00:00:00',
            '2019-11-24T01:30:00',
            '2019-11-24T02:30:00',
            '2019-11-24T03:30:00',
            '2019-11-24T04:30:00',
            '2019-11-24T05:30:00',
            '2019-11-24T06:30:00',
          ],
        },
        tooltip: {
          x: {
            format: 'dd/MM/yy HH:mm',
          },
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

      {
        chart: {
          height: 350,
          type: 'radar',
          toolbar: {
            show: false,
          },
        },
        series: [
          {
            name: 'Weekly Revenue',
            data: [30, 110, 50, 40, 60, 90, 45],
          },
        ],
        labels: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        plotOptions: {
          radar: {
            size: 140,
            polygons: {
              strokeColors: '#e9e9e9',
              fill: {
                colors: ['#f8f8f8', '#fff'],
              },
            },
          },
        },
        colors: ['#FF4560'],
        markers: {
          size: 4,
          strokeWidth: 2,
        },
        tooltip: {
          y: {
            formatter: (val: number) => val.toString(),
          },
        },
        yaxis: {
          tickAmount: 7,
          labels: {
            formatter: (val: number, i: number) => {
              return i % 2 === 0 ? val.toString() : '';
            },
          },
        },
        legend: {
          show: false,
        },
      },
    ];
  }
}
