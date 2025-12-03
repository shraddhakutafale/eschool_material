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
import { ParliamentService } from '../parliament.service';

@Component({
  selector: 'app-parliament',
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
  templateUrl: './parliament.component.html',
  styleUrl: './parliament.component.scss'
})
export class ParliamentComponent {

   private readonly translate = inject(TranslateService);
        private readonly dialog = inject(MtxDialog);
        private readonly toastservice = inject(ToastrService);
        private readonly router = inject(Router);
        private readonly authService = inject(AuthService);
        private readonly parliamentService = inject(ParliamentService);


        columns: MtxGridColumn[] = [
  {
    header: this.translate.stream('Constituency Code'),
    field: 'constituencyCode',
    sortable: true,
    minWidth: 150,
    width: '200px',
  },
  {
    header: this.translate.stream('Constituency Name'),
    field: 'constituencyName',
    sortable: true,
    minWidth: 150,
    width: '200px',
  },
  {
    header: this.translate.stream('State Name'),
    field: 'stateName',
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
  parliamentList: any[] = [];
    list: any[] = [];
    isLoading = true;
    businessId: number = 0;
    businessSub!: Subscription;
    totalRecords = 0;
    pageSize = 10;
    page = 0;
    sortField = 'parliamentConstituencyId';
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
    selectedConstituencyId: number | null = null;
    


  
   ngOnInit() {
      this.authService.user().subscribe((user) => {
        this.businessId = user?.businessId || 0;
        this.loadParliamentList();
      });
    }

 loadParliamentList() {
  this.isLoading = true;

  const params = {
    page: this.page + 1,           // current page
    perPage: this.pageSize,        // items per page
    sortField: this.sortField || 'parliamentConstituencyId', // default sort field
    sortOrder: this.sortOrder || 'asc',                       // default sort order
    search: this.searchTerm || '',    // general search term
    filter: this.filter || null       // filter object from UI
  };

  this.parliamentService.getAllParliamentPaging(params)?.subscribe({
    next: (res: any) => {
      // Map the API data if needed
      this.parliamentList = res.data.map(item => ({
        ...item,
        constituencyId: item.parliamentConstituencyId,
        constituencyCode: item.constituencyCode,
        constituencyName: item.constituencyName,
        stateName: item.stateName,
        reservationType: item.reservationType
      }));

      // Optional: select first item by default
      if (this.parliamentList.length > 0) {
        this.selectedConstituencyId = this.parliamentList[0].constituencyId;
      }

      // Pagination info (optional)

      this.isLoading = false;
    },
    error: (err) => {
      console.error('Error fetching parliament list', err);
      this.parliamentList = [];
      this.isLoading = false;
    }
  });
}


filterSearch() {
      this.loadParliamentList();
    }
  
    clearFilter() {
      this.searchTerm = '';
      this.filter = {};
      this.loadParliamentList();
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
      this.loadParliamentList();
    }

    
    add() {
      this.router.navigate(['parliament/add-parliament']); // Change '/add-product' to the correct route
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
      this.loadParliamentList();
    }
  
    changePage(e: any) {
      console.log(e);
      this.pageSize = e.pageSize;
      this.page = e.pageIndex;
      this.loadParliamentList();
    }
     changePageSize(e: any) {
      console.log(e);
      this.pageSize = e.pageSize;
      this.page = e.pageIndex;
      this.loadParliamentList();
    }




edit(record: any) {
  console.log('Editing:', record);

  if (!record.parliamentConstituencyId) {
    this.toastservice.error('Invalid record ID');
    return;
  }

  this.router.navigate(['parliament/add-parliament', record.parliamentConstituencyId], {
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
  if (!record.parliamentConstituencyId) {
    this.toastservice.error('Invalid parliament record');
    return;
  }

  // Call API to delete parliament record
  this.parliamentService.delete({ id: record.parliamentConstituencyId }).subscribe({
    next: (res: any) => {
      if (res.status) {
        this.toastservice.success('Parliament record deleted successfully');

        // Remove deleted record from the displayed list
        this.parliamentList = this.parliamentList.filter(
          (p: any) => p.parliamentConstituencyId !== record.parliamentConstituencyId
        );

        // Optionally reload the list from backend
        this.loadParliamentList();
      } else {
        this.toastservice.error(res.message || 'Failed to delete parliament record');
      }
    },
    error: (err) => {
      this.toastservice.error('Server error while deleting parliament record');
      console.error('Delete error:', err);
    }
  });
}


}
