import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardContent, MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator } from '@angular/material/paginator';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterModule } from '@angular/router';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { PageHeaderComponent } from '@shared';
import { IotdataService } from '../iotdata.service';
import { ToastrService } from 'ngx-toastr';
import { MatTableDataSource } from '@angular/material/table';

@Component({
  selector: 'app-iotdata-list',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatRadioModule,
    MatIconModule,
    MtxGridModule,
    PageHeaderComponent,
    RouterModule,
    MatPaginator,
    MatCardModule,
    MatSelectModule,
  ],
  templateUrl: './iotdata-list.component.html',
  styleUrl: './iotdata-list.component.scss',
})
export class IotdataListComponent {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly router = inject(Router);
  private readonly iotdataService = inject(IotdataService);
  private readonly toastService = inject(ToastrService);

  columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('IP Address'),
      field: 'ipAddress',
      minWidth: 150,
    },
    {
      header: this.translate.stream('Post ID'),
      field: 'postId',
      minWidth: 100,
    },
    {
      header: this.translate.stream('Device ID'),
      field: 'deviceId',
      minWidth: 150,
    },
    {
      header: this.translate.stream('Sensor Datatype'),
      field: 'sensorDatatype',
      minWidth: 150,
    },
    {
      header: this.translate.stream('Local Millis'),
      field: 'localMillis',
      minWidth: 150,
    },
    {
      header: this.translate.stream('RTC Timestamp'),
      field: 'rtcTimestamp',
      minWidth: 150,
    },
    {
      header: this.translate.stream('Device Temperature'),
      field: 'deviceTemperature',
      minWidth: 150,
    },
    {
      header: this.translate.stream('IMU Pitch'),
      field: 'imuPitch',
      minWidth: 150,
    },
    {
      header: this.translate.stream('IMU Roll'),
      field: 'imuRoll',
      minWidth: 150,
    },
    {
      header: this.translate.stream('IMU Yaw'),
      field: 'imuYaw',
      minWidth: 150,
    },
    {
      header: this.translate.stream('Ambiance Humidity'),
      field: 'ambianceHumidity',
      minWidth: 150,
    },
    {
      header: this.translate.stream('Ambiance Temperature'),
      field: 'ambianceTemperature',
      minWidth: 150,
    },
    {
      header: this.translate.stream('Heat Index'),
      field: 'heatIndex',
      minWidth: 150,
    },
    {
      header: this.translate.stream('Surface Temperature'),
      field: 'surfaceTemperature',
      minWidth: 150,
    },
    {
      header: this.translate.stream('Deep Soil Moisture'),
      field: 'deepSoilMoisture',
      minWidth: 150,
    },
    {
      header: this.translate.stream('Strain Measurement'),
      field: 'strainMeasurement',
      minWidth: 150,
    },
    {
      header: this.translate.stream('Operation'),
      field: 'operation',
      minWidth: 200,
      width: '200px',
      pinned: 'right',
      type: 'button',
      buttons: [
        {
          type: 'icon',
          icon: 'edit',
          tooltip: this.translate.stream('edit'),
          click: record => this.edit(record),
        },
        {
          type: 'icon',
          icon: 'visibility',
          tooltip: this.translate.stream('view'),
          click: record => this.view(record),
        },
        {
          type: 'icon',
          color: 'warn',
          icon: 'delete',
          tooltip: this.translate.stream('delete'),
          pop: {
            title: this.translate.stream('confirm_delete'),
            closeText: this.translate.stream('close'),
            okText: this.translate.stream('ok'),
          },
          click: record => this.delete(record),
        },
      ],
    },
  ];

  list: any[] = [];
  dataSource = new MatTableDataSource<any>([]);

  isLoading = true;
  totalRecords = 0;
  pageSize = 10;
  page = 0;
  sortField = 'iotId';
  sortOrder = 'desc';
  searchTerm = '';
  filter: any = {};
  showFields = false;
  multiSelectable = true;
  rowSelectable = true;
  hideRowSelectionCheckbox = false;
  showToolbar = true;
  columnHideable = true;
  columnSortable = true;
  columnPinnable = true;
  rowHover = false;
  rowStriped = false;
  showPaginator = false;
  expandable = false;
  columnResizable = false;

  ngOnInit() {
    this.loadIotDataList();
    this.isLoading = false;
  }

  loadIotDataList() {
    this.isLoading = true;
    const params = {
      page: this.page + 1, // API expects 1-based index
      perPage: this.pageSize,
      sortField: this.sortField,
      sortOrder: this.sortOrder,
      search: this.searchTerm,
      filter: this.filter,
    };
    this.iotdataService.getAllIotDevicePaging(params).subscribe(res => {
      this.list = res.data;
      this.totalRecords = res.pagination.totalItems;
      this.page = res.pagination.currentPage - 1;
      this.pageSize = res.pagination.perPage;
      this.isLoading = false;
    });
  }

  add() {
  }

  edit(value: any) {
   
  }

  view(value: any) {}
  delete(record: any) {}

  filters() {
    this.showFields = !this.showFields; // Toggle the visibility of fields when the button is clicked
  }

  filterSearch() {}

  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
  }

  changeSelect(e: any) {
    console.log(e);
  }

  changeSort(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
  }

  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
  }

  onDateRangeChange() {
    const today = new Date();
    const todayString = today.toISOString().split('T')[0]; // Get today's date in YYYY-MM-DD format

    if (this.filter.dateRange === 'last7days') {
      const last7Days = new Date();
      last7Days.setDate(today.getDate() - 7);
      this.filter.startDate = last7Days.toISOString().split('T')[0];
      this.filter.endDate = todayString;
    } else if (this.filter.dateRange === 'last30days') {
      const last30Days = new Date();
      last30Days.setDate(today.getDate() - 30);
      this.filter.startDate = last30Days.toISOString().split('T')[0];
      this.filter.endDate = todayString;
    } else if (this.filter.dateRange === 'custom') {
      this.filter.startDate = this.filter.startDate || todayString;
      this.filter.endDate = this.filter.endDate || todayString;
      // Custom date range: do nothing, user will select dates
    } else {
      this.filter.startDate = '';
      this.filter.endDate = '';
    }

    // Call method to update the data based on the selected filter
  }
}
