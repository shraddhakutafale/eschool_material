import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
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
import { ConstituencyService } from '../constituency.service';

@Component({
  selector: 'app-constituency',
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatRadioModule,
    MatIconModule,
    MtxGridModule,
    MatPaginatorModule,
    MatCardModule,
    MatSelectModule,
    PageHeaderComponent
],
  templateUrl: './constituency.component.html',
  styleUrl: './constituency.component.scss'
})
export class ConstituencyComponent {

 private readonly translate = inject(TranslateService);
        private readonly dialog = inject(MtxDialog);
        private readonly toastservice = inject(ToastrService);
        private readonly router = inject(Router);
        private readonly authService = inject(AuthService);
         private readonly constituencyService = inject(ConstituencyService);

 columns: MtxGridColumn[] = [
  {
    header: this.translate.stream('Constituency Code'),
    field: 'constituencyCode',
    sortable: true,
    minWidth: 150,
    width: '200px', // width for consistent display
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
    header: this.translate.stream('District Name'),
    field: 'districtName',
    sortable: true,
    minWidth: 150,
    width: '200px',
  },
  {
    header: this.translate.stream('Constituency Number'),
    field: 'constituencyNumber',
    sortable: true,
    minWidth: 120,
    width: '150px',
  },
  {
    header: this.translate.stream('Total Voters'),
    field: 'totalVoters',
    sortable: true,
    minWidth: 120,
    width: '150px',
  },
  {
    header: this.translate.stream('Reservation Type'),
    field: 'reservationType',
    sortable: true,
    minWidth: 120,
    width: '150px',
  },
  {
    header: this.translate.stream('parliament Constituency Id'),
    field: 'parliamentConstituencyId',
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
  constituencyList: any[] = [];
 list: any[] = [];
    isLoading = true;
    businessId: number = 0;
    businessSub!: Subscription;
    totalRecords = 0;
    pageSize = 10;
    page = 0;
    sortField = 'constituencyId';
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
        this.loadConstituencyList();
      });
    }

    loadConstituencyList() {
  this.isLoading = true;

  const params = {
    page: this.page + 1,           // current page
    perPage: this.pageSize,        // items per page
    sortField: this.sortField || 'constituencyId', // default sort field
    sortOrder: this.sortOrder || 'asc',           // default sort order
    search: this.searchTerm || '',    // general search term
    filter: this.filter || null       // filter object from UI
  };

  this.constituencyService.getAllConstituencyPaging(params)?.subscribe({
    next: (res: any) => {
      // Map API data properly
      this.constituencyList = res.data.map(item => ({
        constituencyId: item.constituencyId,
        constituencyCode: item.constituencyCode,
        constituencyName: item.constituencyName,
        districtName: item.districtName,
        stateName: item.stateName,
        constituencyNumber: item.constituencyNumber,
        totalVoters: item.totalVoters,
        reservationType: item.reservationType,
        parliamentConstituencyId: item.parliamentConstituencyId,
        created_at: item.created_at,
        updated_at: item.updated_at
      }));

      // Optional: select first item by default
      if (this.constituencyList.length > 0) {
        this.selectedConstituencyId = this.constituencyList[0].constituencyId;
      }

      // Pagination info (optional)
      
      this.isLoading = false;
    },
    error: (err) => {
      console.error('Error fetching constituency list', err);
      this.constituencyList = [];
      this.isLoading = false;
    }
  });
}



filterSearch() {
      this.loadConstituencyList();
    }
  
    clearFilter() {
      this.searchTerm = '';
      this.filter = {};
      this.loadConstituencyList();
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
      this.loadConstituencyList();
    }

    
    add() {
      this.router.navigate(['constituency/add-constituency']); // Change '/add-product' to the correct route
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
      this.loadConstituencyList();
    }
  
    changePage(e: any) {
      console.log(e);
      this.pageSize = e.pageSize;
      this.page = e.pageIndex;
      this.loadConstituencyList();
    }
     changePageSize(e: any) {
      console.log(e);
      this.pageSize = e.pageSize;
      this.page = e.pageIndex;
      this.loadConstituencyList();
    }


    edit(record: any) {
  console.log('Editing:', record);
  this.router.navigate(['constituency/add-constituency', record.id], {
    state: { data: record }, // passing full voter object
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
  // Ensure we have the proper ID
  if (!record.constituencyId) {
    this.toastservice.error('Invalid constituency record');
    return;
  }

  // Directly delete without confirm popup
  this.constituencyService.delete({ id: record.constituencyId }).subscribe({
    next: (res: any) => {
      if (res.status) {
        this.toastservice.success('Constituency deleted successfully');
        // Remove from displayed list
        this.constituencyList = this.constituencyList.filter(
          (c: any) => c.constituencyId !== record.constituencyId
        );
        // Reload the list from backend
        this.loadConstituencyList();
      } else {
        this.toastservice.error(res.message || 'Failed to delete constituency');
      }
    },
    error: (err) => {
      this.toastservice.error('Server error while deleting constituency');
      console.error('Delete error:', err);
    }
  });
}




}
