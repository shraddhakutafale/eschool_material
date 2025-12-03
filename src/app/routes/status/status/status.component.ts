import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule, MatIcon } from '@angular/material/icon';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';
import { AuthService } from '@core';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { PageHeaderComponent } from '@shared';
import { EventService } from 'app/routes/event/event.service';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { StatusService } from '../status.service';

@Component({
  selector: 'app-status',
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatRadioModule,
    MtxGridModule,
    MatPaginatorModule,
    MatCardModule,
    MatSelectModule,
    MatIcon,
    PageHeaderComponent
],
  templateUrl: './status.component.html',
  styleUrl: './status.component.scss'
})
export class StatusComponent {

   private readonly translate = inject(TranslateService);
          private readonly dialog = inject(MtxDialog);
          private readonly toastservice = inject(ToastrService);
          private readonly router = inject(Router);
          private readonly authService = inject(AuthService);
          private readonly statusService = inject(StatusService);


          columns: MtxGridColumn[] = [
  {
    header: this.translate.stream('Work Name'),
    field: 'workName',
    sortable: true,
    minWidth: 150,
    width: '200px',
  },
 
  {
    header: this.translate.stream('Work Date'),
    field: 'workDate',
    sortable: true,
    minWidth: 150,
    width: '180px',
  },
  {
    header: this.translate.stream('Status'),
    field: 'status',
    sortable: true,
    minWidth: 120,
    width: '150px',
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
        tooltip: this.translate.stream('Edit'),
        click: record => this.edit(record),
      },
      {
        type: 'icon',
        icon: 'visibility',
        tooltip: this.translate.stream('View'),
        // click: record => this.view(record),
      },
      {
        type: 'icon',
        color: 'warn',
        icon: 'delete',
        tooltip: this.translate.stream('Delete'),
        pop: {
          title: this.translate.stream('Confirm Delete'),
          closeText: this.translate.stream('Close'),
          okText: this.translate.stream('OK'),
        },
        click: record => this.delete(record),
      },
    ],
  },
];

  statusList: any[] = [];
 list: any[] = [];
    isLoading = true;
    businessId: number = 0;
    businessSub!: Subscription;
    totalRecords = 0;
    pageSize = 10;
    page = 0;
    sortField = 'statusId';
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
  loadingExcel = false;
  showInstructions = false;
  selectedStatusId: number | null = null;
   


  
   ngOnInit() {
      this.authService.user().subscribe((user) => {
        this.businessId = user?.businessId || 0;
        this.loadStatusList();
      });
    }

    loadStatusList() {
  this.isLoading = true;

  const params = {
    page: this.page + 1,                // current page
    perPage: this.pageSize,             // items per page
    sortField: this.sortField || 'statusId',  // default sort field
    sortOrder: this.sortOrder || 'asc',       // default sort order
    search: this.searchTerm || '',      // search term from input box
    filter: this.filter || null         // filter object from dropdown/checkboxes
  };

  this.statusService.getAllStatusPaging(params)?.subscribe({
    next: (res: any) => {

      // Map API response to your table model
      this.statusList = res.data.map(item => ({
  statusId: item.statusId,
  workName: item.workName,
  funds: item.funds,
  workDate: item.workDate,
  status: item.status,
  image: item.image,
  reportPdf: item.reportPdf,
  originalName: item.originalName,
  createdDate: item.createdDate,
  modifiedDate: item.modifiedDate
}));


      // Optional: select first record by default
      if (this.statusList.length > 0) {
        this.selectedStatusId = this.statusList[0].statusId;
      }

      // pagination (if required)
      // this.totalItems = res.total;

      this.isLoading = false;
    },

    error: (err) => {
      console.error('Error fetching status list', err);
      this.statusList = [];
      this.isLoading = false;
    }
  });
}


filterSearch() {
      this.loadStatusList();
    }
  
    clearFilter() {
      this.searchTerm = '';
      this.filter = {};
      this.loadStatusList();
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
      this.loadStatusList();
    }

    
    add() {
      this.router.navigate(['status/add-status']); // Change '/add-product' to the correct route
    }
  
    filters() {
      this.showFields = !this.showFields;  // Toggle the visibility of fields when the button is clicked
    }

    
 changeSelect(e: any) {
      console.log(e);
    }
  
    changeSort(e: any) {
      console.log(e);
      this.pageSize = e.pageSize;
      this.page = e.pageIndex;
      this.loadStatusList();
    }
  
    changePage(e: any) {
      console.log(e);
      this.pageSize = e.pageSize;
      this.page = e.pageIndex;
      this.loadStatusList();
    }
     changePageSize(e: any) {
      console.log(e);
      this.pageSize = e.pageSize;
      this.page = e.pageIndex;
      this.loadStatusList();
    }


  edit(record: any) {
  console.log('Editing:', record);

  this.router.navigate(['status', 'add-status', record.statusId], {
    state: { statusData: record }
  });
}

delete(record: any) {

  if (!record.statusId) {
    this.toastservice.error('Invalid Status ID');
    return;
  }

  this.statusService.delete({ id: record.statusId }).subscribe({
    next: (res: any) => {
      if (res.status) {
        this.toastservice.success('Status deleted successfully');

        // remove deleted item from list
        this.statusList = this.statusList.filter(
          (item: any) => item.statusId !== record.statusId
        );

        this.loadStatusList();
      } else {
        this.toastservice.error(res.message || 'Failed to delete');
      }
    },
    error: (err) => {
      this.toastservice.error('Server error while deleting status');
      console.error(err);
    }
  });
}





}
