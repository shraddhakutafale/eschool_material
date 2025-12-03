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
import { VoterService } from '../voter.service';
import * as XLSX from 'xlsx';

import { saveAs } from 'file-saver';
import { ImportsExcelsComponent } from '../imports-excels/imports-excels.component';


@Component({
  selector: 'app-voter',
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
  templateUrl: './voter.component.html',
  styleUrl: './voter.component.scss'
})
export class VoterComponent {

  private readonly translate = inject(TranslateService);
          private readonly dialog = inject(MtxDialog);
          private readonly toastservice = inject(ToastrService);
          private readonly router = inject(Router);
          private readonly authService = inject(AuthService);
          private readonly voterService = inject(VoterService);

       columns: MtxGridColumn[] = [
  {
    header: this.translate.stream('EPIC No'),
    field: 'epic_no',
    sortable: true,
    minWidth: 150,
    width: '180px',
  },
  {
    header: this.translate.stream('Full Name'),
    field: 'full_name',
    sortable: true,
    minWidth: 200,
    width: '220px',
  },
  
  
  {
    header: this.translate.stream('Booth No'),
    field: 'booth_no',
    sortable: true,
    minWidth: 120,
    width: '150px',
  },
  {
    header: this.translate.stream('Serial No'),
    field: 'serial_no',
    sortable: true,
    minWidth: 120,
    width: '150px',
  },
  {
    header: this.translate.stream('Part No'),
    field: 'part_no',
    sortable: true,
    minWidth: 120,
    width: '150px',
  },
  {
    header: this.translate.stream('Assembly Code'),
    field: 'assembly_code',
    sortable: true,
    minWidth: 150,
    width: '180px',
  },
  {
    header: this.translate.stream('Ward No'),
    field: 'ward_no',
    sortable: true,
    minWidth: 120,
    width: '150px',
  },
  {
    header: this.translate.stream('Source Page'),
    field: 'source_page',
    sortable: true,
    minWidth: 150,
    width: '180px',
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
voterList: any[] = [];    
selectedVoterId: number | null = null;



  
   ngOnInit() {
      this.authService.user().subscribe((user) => {
        this.businessId = user?.businessId || 0;
        this.loadVoterList();
      });
    }

    loadVoterList() {
  this.isLoading = true;

  const params = {
    page: this.page + 1,           // current page
    perPage: this.pageSize,        // items per page
    sortField: this.sortField || 'id', // default sort field
    sortOrder: this.sortOrder || 'asc', // default sort order
    search: this.searchTerm || '',      // general search term
    filter: this.filter || null         // filter object from UI
  };

  this.voterService.getAllVoterPaging(params)?.subscribe({
    next: (res: any) => {
      // Map the API data if needed
      this.list = res.data.map(item => ({
        id: item.id,
        epic_no: item.epic_no,
        full_name: item.full_name,
        husband_father_name: item.husband_father_name,
        relation_type: item.relation_type,
        first_name: item.first_name,
        last_name: item.last_name,
        father_name: item.father_name,
        age: item.age,
        gender: item.gender,
        address: item.address,
        booth_no: item.booth_no,
        serial_no: item.serial_no,
        part_no: item.part_no,
        assembly_code: item.assembly_code,
        ward_no: item.ward_no,
        source_page: item.source_page,
        extraction_date: item.extraction_date,
        created_at: item.created_at,
        updated_at: item.updated_at
      }));

      // Optional: select first voter by default
      if (this.list.length > 0) {
        this.selectedVoterId = this.list[0].id;
      }

      // Pagination info
      this.totalRecords = res.pagination?.totalItems || this.list.length;

      this.isLoading = false;
    },
    error: (err) => {
      console.error('Error fetching voter list', err);
      this.list = [];
      this.isLoading = false;
    }
  });
}


filterSearch() {
      this.loadVoterList();
    }
  
    clearFilter() {
      this.searchTerm = '';
      this.filter = {};
      this.loadVoterList();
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
      this.loadVoterList();
    }

    
    add() {
      this.router.navigate(['voter/add-voter']); // Change '/add-product' to the correct route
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
      this.loadVoterList();
    }
  
    changePage(e: any) {
      console.log(e);
      this.pageSize = e.pageSize;
      this.page = e.pageIndex;
      this.loadVoterList();
    }
     changePageSize(e: any) {
      console.log(e);
      this.pageSize = e.pageSize;
      this.page = e.pageIndex;
      this.loadVoterList();
    }
edit(record: any) {
  console.log('Editing:', record);
  this.router.navigate(['voter/add-voter', record.id], {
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
  if (!record.id) {
    this.toastservice.error('Invalid voter record');
    return;
  }


    this.voterService.deleteVoter({ id: record.id }).subscribe({
      next: (res: any) => {
        if (res.status) {
          this.toastservice.success('Voter deleted successfully');
          this.list = this.list.filter((c: any) => c.id !== record.id);
          this.loadVoterList();
        } else {
          this.toastservice.error(res.message || 'Failed to delete voter');
        }
      },
      error: () => this.toastservice.error('Server error while deleting voter')
    });
  
}

  // Download Excel Template
downloadTemplate() {
  const headers = [
    'epic_no',
    'full_name',
    'husband_father_name',
    'relation_type',
    'first_name',
    'last_name',
    'father_name',
    'age',
    'gender',
    'address',
    'booth_no',
    'serial_no',
    'part_no',
    'assembly_code',
    'ward_no',
    'source_page'
  ];

  // Empty row to show headers only
  const data = [headers.reduce((acc, field) => ({ ...acc, [field]: '' }), {})];

  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data, { header: headers });
  const wb: XLSX.WorkBook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'VotersTemplate');

  XLSX.writeFile(wb, 'voters_template.xlsx');
  this.showInstructions = false;
}

addExcel() {
  this.loadingExcel = true;

  const ref = this.dialog.originalOpen(ImportsExcelsComponent, {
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

      this.loadVoterList(); // refresh list in parent page
    }
  });
}
// After uploading Excel


// Export Excel
// Export Excel
exportExcel() {
  if (!this.list || this.list.length === 0) {
    this.toastservice.warning('No data to export');
    return;
  }

  const headers = [
    'epic_no',
    'full_name',
    'husband_father_name',
    'relation_type',
    'first_name',
    'last_name',
    'father_name',
    'age',
    'gender',
    'address',
    'booth_no',
    'serial_no',
    'part_no',
    'assembly_code',
    'ward_no',
    'source_page'
  ];

  const exportData = this.list.map(item => {
    return {
      epic_no: item.epic_no || '',
      full_name: item.full_name || '',
      husband_father_name: item.husband_father_name || '',
      relation_type: item.relation_type || '',
      first_name: item.first_name || '',
      last_name: item.last_name || '',
      father_name: item.father_name || '',
      age: item.age || '',
      gender: item.gender || '',
      address: item.address || '',
      booth_no: item.booth_no || '',
      serial_no: item.serial_no || '',
      part_no: item.part_no || '',
      assembly_code: item.assembly_code || '',
      ward_no: item.ward_no || '',
      source_page: item.source_page || ''
    };
  });

  // Make Excel sheet with the keys as headers
  const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData, { header: headers });
  const workbook: XLSX.WorkBook = { Sheets: { 'Voters': worksheet }, SheetNames: ['Voters'] };
  const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

  const blob: Blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
  saveAs(blob, `voters_${new Date().toISOString().split('T')[0]}.xlsx`);

  this.toastservice.success('Excel exported with proper headers!');
}

}