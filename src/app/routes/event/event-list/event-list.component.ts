import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { PageHeaderComponent } from '@shared';
import { MatIconModule } from '@angular/material/icon';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatCard, MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';

import { MatSelectModule } from '@angular/material/select';
import { EventService } from '../event.service';
import { ViewEventComponent } from '../view-event/view-event.component';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';


@Component({
  selector: 'app-event-list',
  templateUrl: './event-list.component.html',
  styleUrls: ['./event-list.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatRadioModule,
    MatIconModule,
    MtxGridModule,
    PageHeaderComponent,
    MatPaginatorModule,
    MatCardModule,
    MatSelectModule

  ],
})
export class EventListComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly toastservice = inject(ToastrService);
  private readonly router = inject(Router);

  private readonly eventService = inject(EventService);
  private readonly businessContext = inject(BusinessContextService);
    private readonly authService = inject(AuthService);
  


  columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('Event Name'),
      field: 'eventName',
      sortable: true,
      minWidth: 100,
      width: '200px',
    },

    {
      header: this.translate.stream('Venue'),
      field: 'venue',
      sortable: true,
      minWidth: 150,
      width: '200px',
    },
    {
      header: this.translate.stream('Start Date'),
      field: 'startDate',
      sortable: true,
      minWidth: 150,
      width: '150px',
    },
    {
      header: this.translate.stream('End Date'),
      field: 'endDate',
      sortable: true,
      minWidth: 150,
      width: '150px',
    },
    {
      header: this.translate.stream('Created Date'),
      field: 'createdDate',
      minWidth: 150,
      width: '150px',
    },

    {
      header: this.translate.stream('operation'),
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
  isLoading = true;
  businessId: number = 0;
  businessSub!: Subscription;
  totalRecords = 0;
  pageSize = 10;
  page = 0;
  sortField = 'eventId';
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
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
      this.loadEventList();
    });
  }

  
  loadEventList() {
    this.isLoading = true;
    const params = {
      page: this.page + 1,  // API expects 1-based index
      perPage: this.pageSize,
      sortField: this.sortField,
      sortOrder: this.sortOrder,
      search: this.searchTerm,
      filter: this.filter,
      businessId: parseInt(this.businessId as any, 10) || 0

    };
    this.eventService.getAllEventPaging(params).subscribe((res) => {
      this.list = res.data;
      this.totalRecords = res.pagination.totalItems;
      this.page = res.pagination.currentPage - 1;
      this.pageSize = res.pagination.perPage;
      this.isLoading = false;
    });
  }

  filterSearch() {
    this.loadEventList();
  }

  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
    this.loadEventList();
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
    this.loadEventList();
  }

  add() {
    this.router.navigate(['event/add-event']); // Change '/add-product' to the correct route
  }

  filters() {
    this.showFields = !this.showFields;  // Toggle the visibility of fields when the button is clicked
  }


  edit(record: any) {
    console.log(record);
    this.router.navigate(['/event/add-event', record.eventId], {
      state: { event: record },
    });
  }


  view(value: any) {
    const dialogRef = this.dialog.originalOpen(ViewEventComponent, {
      width: '600px',
      data: value,  // Pass event details to the View component
    });

    dialogRef.afterClosed().subscribe(() => {
      console.log('View dialog closed');
    });
  }

  delete(value: any) {
    this.eventService.deleteevent(value).subscribe((res) => {
      if (res.status) {
        this.toastservice.success('Event deleted successfully');
       this.loadEventList();
        this.list = this.list.filter(event => event.eventId !== value.eventId);
      } else {
        this.toastservice.error('Failed to delete Event');
      }
    });
  }

  changeSelect(e: any) {
    console.log(e);
  }

  changeSort(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadEventList();
  }

  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadEventList();
  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadEventList();
  }
}
