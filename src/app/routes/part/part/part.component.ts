import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {  inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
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
import { PartService } from '../part.service';
@Component({
  selector: 'app-part',
  imports: [ CommonModule,
                FormsModule,
                MatButtonModule,
                MatCheckboxModule,
                MatRadioModule,
                MatIconModule,
                MtxGridModule,
                PageHeaderComponent,
                MatPaginatorModule,
                MatCardModule,
                MatSelectModule],
  templateUrl: './part.component.html',
  styleUrl: './part.component.scss'
})
export class PartComponent {

     private readonly translate = inject(TranslateService);
          private readonly dialog = inject(MtxDialog);
          private readonly toastservice = inject(ToastrService);
          private readonly router = inject(Router);
          private readonly authService = inject(AuthService);
        private readonly partService = inject(PartService);  

          columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('Part No'),
      field: 'partNo',
      sortable: true,
      minWidth: 150,
      width: '200px',
    },
    {
      header: this.translate.stream('Part Name'),
      field: 'partName',
      sortable: true,
      minWidth: 150,
      width: '200px',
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
        click: record => this.view(record),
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

  partList: any[] = [];
    list: any[] = [];
    isLoading = true;
    businessId: number = 0;
    businessSub!: Subscription;
    totalRecords = 0;
    pageSize = 10;
    page = 0;
    sortField = 'partId';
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
selectedPartId: number | null = null;



totalItems = 0;

 
    


  
   ngOnInit() {
      this.authService.user().subscribe((user) => {
        this.businessId = user?.businessId || 0;
        this.loadPartList();
      });
    }

    loadPartList() {
  this.isLoading = true;

  const params = {
    page: this.page + 1,             // current page index starts from 0 in Angular
    perPage: this.pageSize,          // page size
    sortField: this.sortField || 'partId',   // default sort field
    sortOrder: this.sortOrder || 'asc',      // default sort order
    search: this.searchTerm || '',           // global search text
    filter: this.filter || null              // filter object
  };

  this.partService.getAllPartPaging(params)?.subscribe({
    next: (res: any) => {
      // Map the API response
      this.partList = res.data.map(item => ({
        ...item,
        partId: item.partId,
        partCode: item.partCode,
        partName: item.partName,
        stateName: item.stateName,
        districtName: item.districtName
      }));

      // Optional — select first part by default
      if (this.partList.length > 0) {
        this.selectedPartId = this.partList[0].partId;
      }

      // Pagination metadata (if needed)
      this.totalItems = res.pagination?.totalItems || 0;

      this.isLoading = false;
    },
    error: (err) => {
      console.error('Error fetching part list', err);
      this.partList = [];
      this.isLoading = false;
    }
  });
}



filterSearch() {
      this.loadPartList();
    }
  
    clearFilter() {
      this.searchTerm = '';
      this.filter = {};
      this.loadPartList();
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
      this.loadPartList();
    }

    
    add() {
      this.router.navigate(['part/add-part']); // Change '/add-product' to the correct route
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
      this.loadPartList();
    }
  
    changePage(e: any) {
      console.log(e);
      this.pageSize = e.pageSize;
      this.page = e.pageIndex;
      this.loadPartList();
    }
     changePageSize(e: any) {
      console.log(e);
      this.pageSize = e.pageSize;
      this.page = e.pageIndex;
      this.loadPartList();
    }




edit(record: any) {
  console.log('Editing:', record);

  if (!record.partId) {
    this.toastservice.error('Invalid record ID');
    return;
  }

  this.router.navigate(['part/add-part', record.partId], {
    state: { data: record }, // passing full constituency object
  });
}





 view(value: any) {
    // const dialogRef = this.dialog.originalOpen(ViewDataComponent, {
    //   width: '600px',
    //   data: value,  // Pass event details to the View component
    // });

    // dialogRef.afterClosed().subscribe(() => {
    //   console.log('View dialog closed');
    // });
  }

delete(record: any) {
  if (!record.partId) {
    this.toastservice.error('Invalid part record');
    return;
  }

  this.partService.delete({ id: record.partId }).subscribe({
    next: (res: any) => {
      if (res.status) {
        this.toastservice.success('Part record deleted successfully');

        // Remove deleted record from list
        this.partList = this.partList.filter(
          (p: any) => p.partId !== record.partId
        );

        // Reload fresh list
        this.loadPartList();
      } else {
        this.toastservice.error(res.message || 'Failed to delete part record');
      }
    },
    error: (err) => {
      this.toastservice.error('Server error while deleting part record');
      console.error('Delete error:', err);
    }
  });
}





}
