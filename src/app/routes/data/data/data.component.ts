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
import { DataService } from '../data.service';
import { ViewDataComponent } from '../view-data/view-data.component';
import * as XLSX from 'xlsx';

import { saveAs } from 'file-saver';
import { ImportExcelsComponent } from '../import-excels/import-excels.component';



@Component({
  selector: 'app-data',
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
  templateUrl: './data.component.html',
  styleUrl: './data.component.scss'
})
export class DataComponent {

  private readonly translate = inject(TranslateService);
      private readonly dialog = inject(MtxDialog);
      private readonly toastservice = inject(ToastrService);
      private readonly router = inject(Router);
      private readonly dataservice = inject(DataService);
      private readonly authService = inject(AuthService);


      columns: MtxGridColumn[] = [
  {
    header: this.translate.stream('Full Name'),
    field: 'fullName',
    sortable: true,
    minWidth: 150,
    width: '200px',
  },
  {
    header: this.translate.stream('Mobile No'),
    field: 'mobileNo',
    sortable: true,
    minWidth: 120,
    width: '150px',
  },
  {
    header: this.translate.stream('Date of Birth'),
    field: 'dob',
    sortable: true,
    minWidth: 120,
    width: '150px',
  },
  {
    header: this.translate.stream('Created Date'),
    field: 'createdDate',
    sortable: true,
    minWidth: 150,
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


    list: any[] = [];
    isLoading = true;
    businessId: number = 0;
    businessSub!: Subscription;
    totalRecords = 0;
    pageSize = 10;
    page = 0;
    sortField = 'id';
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

  
  
   ngOnInit() {
      this.authService.user().subscribe((user) => {
        this.businessId = user?.businessId || 0;
        this.loadDataList();
      });
    }

    loadDataList() {
  this.isLoading = true;

  const params = {
    page: this.page + 1,  
    perPage: this.pageSize,
    sortField: this.sortField,
    sortOrder: this.sortOrder,
    search: this.searchTerm,
    filter: this.filter,
    businessId: parseInt(this.businessId as any, 10) || 0
  };

  this.dataservice.getAllDataPaging(params).subscribe({
    next: (res) => {
      this.list = res.data || [];
      this.totalRecords = res.pagination?.totalItems || 0;
      this.page = (res.pagination?.currentPage || 1) - 1;
      this.pageSize = res.pagination?.perPage || 10;
      this.isLoading = false;
    },
    error: (err) => {
      console.error('Error loading data list:', err);
      this.isLoading = false;
    }
  });
}

 filterSearch() {
      this.loadDataList();
    }
  
    clearFilter() {
      this.searchTerm = '';
      this.filter = {};
      this.loadDataList();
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
      this.loadDataList();
    }

    add() {
      this.router.navigate(['data/add-data']); // Change '/add-product' to the correct route
    }
  
    filters() {
      this.showFields = !this.showFields;  // Toggle the visibility of fields when the button is clicked
    }
  
  edit(record: any) {
  console.log('Editing:', record);
  this.router.navigate(['data/add-data', record.id], {
    state: { data: record },
  });
}


 changeSelect(e: any) {
      console.log(e);
    }
  
    changeSort(e: any) {
      console.log(e);
      this.pageSize = e.pageSize;
      this.page = e.pageIndex;
      this.loadDataList();
    }
  
    changePage(e: any) {
      console.log(e);
      this.pageSize = e.pageSize;
      this.page = e.pageIndex;
      this.loadDataList();
    }
     changePageSize(e: any) {
      console.log(e);
      this.pageSize = e.pageSize;
      this.page = e.pageIndex;
      this.loadDataList();
    }

    delete(record: any) {
  if (!record.id) return;

  this.dataservice.deleteData(record).subscribe({
    next: (res: any) => {
      if (res.status) {
        this.toastservice.success('data deleted successfully');
        this.list = this.list.filter(c => c.id !== record.id);
        this.loadDataList();
      } else {
        this.toastservice.error('Failed to delete data');
      }
    },
    error: () => this.toastservice.error('Server error while deleting data')
  });
}

 view(value: any) {
    const dialogRef = this.dialog.originalOpen(ViewDataComponent, {
      width: '600px',
      data: value,  // Pass event details to the View component
    });

    dialogRef.afterClosed().subscribe(() => {
      console.log('View dialog closed');
    });
  }


  
downloadTemplate() {
  const headers = [
  'Full Name',
  'Gender',
  'Date of Birth',
  'Age',
  'Mobile No',
  'Email',
  'Address',
  'Village/Town',
  'Taluka/Block',
  'District',
  'State',
  'Pincode',
  'Voter ID',
  'Ward/Booth No',
  'Serial No',
  'Assembly No',
  'Aadhar No',
  'Voter Category',
  'Voter Sub Category',
  'Location Coordinates'
];


  const data = [headers.reduce((acc, field) => ({ ...acc, [field]: '' }), {})];

  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data);
  const wb: XLSX.WorkBook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

  XLSX.writeFile(wb, 'data_template.xlsx');
  this.showInstructions = false;
}

// After uploading Excel
addExcel() {
  this.loadingExcel = true;

  const ref = this.dialog.originalOpen(ImportExcelsComponent, {
    width: '600px',
    disableClose: true,
    data: {}
  });

  ref.afterClosed().subscribe(result => {
    this.loadingExcel = false;

    if (result) {
      this.toastservice.success('Data imported successfully');

      // Clear any filters so newly imported data is visible
      this.filter = {};
      this.searchTerm = '';

      this.loadDataList(); // refresh list in parent page
    }
  });
}



  

  exportExcel() {
  if (!this.list || this.list.length === 0) {
    this.toastservice.warning('No data to export');
    return;
  }

  // Map your data to only export the necessary fields
  const exportData = this.list.map(item => ({
    'Full Name': item.fullName,
    'Mobile No': item.mobileNo,
    'Date of Birth': item.dob,
    'Created Date': item.createdDate
  }));

  const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
  const workbook: XLSX.WorkBook = { Sheets: { 'Data': worksheet }, SheetNames: ['Data'] };
  const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

  const blob: Blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
  const fileName = `DataExport_${new Date().toISOString().split('T')[0]}.xlsx`;
  saveAs(blob, fileName);
}

// addExcel() {
//   this.loadingExcel = true;

//   const ref = this.dialog.originalOpen(ImportExcelsComponent, {
//     width: '600px',
//     disableClose: true,
//     data: {}
//   });

//   ref.afterClosed().subscribe(result => {
//     this.loadingExcel = false;

//     if (result) {
//       this.toastservice.success('Data imported successfully');
//       this.loadDataList(); // refresh list in parent page
//     }
//   });
// }




  // Other methods (add, edit, view, delete, filters, changePage etc.) remain unchanged...
}


  


