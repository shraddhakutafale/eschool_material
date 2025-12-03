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
import { LeadService } from '../lead.service';
import { ViewLeadComponent } from '../view-lead/view-lead.component';
import { MatSelectModule } from '@angular/material/select';
import { MatMenuModule } from '@angular/material/menu';
import { AddStudentAdmissionComponent } from 'app/routes/student/add-student-admission/add-student-admission.component';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { SelectionModel } from '@angular/cdk/collections';
import { MatProgressBar } from '@angular/material/progress-bar';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatOptionModule } from '@angular/material/core';


@Component({
  selector: 'app-lead-list',
  templateUrl: './lead-list.component.html',
  styleUrls: ['./lead-list.component.scss'],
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
    MatSelectModule,
    MatTableModule,
    MatProgressBar,
    MatMenuModule,
    MatDialogModule, 
    MatFormFieldModule,
    MatInputModule, 
    MatOptionModule,
        
],
})
export class LeadListComponent implements OnInit {

  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly toastservice = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly businessContext = inject(BusinessContextService);
  private readonly authService = inject(AuthService);
  

  private readonly leadService = inject(LeadService);

    columns: MtxGridColumn[] = [
      {
        header: this.translate.stream('Inquiry No'),
        field: 'inquiryNo',
        sortable: true,
        minWidth: 100,
        width: '100px',
      },
      {
        header: this.translate.stream('Created Date'),
        field: 'createdDate',
        sortable: true,
        disabled: true,
        minWidth: 200,
        width: '250px',
      },
      {
        header: this.translate.stream('Project Type'),
        field: 'projectType',
        minWidth: 100,
      },
      {
        header: this.translate.stream('First Name'),
        field: 'fName',
        minWidth: 100,
      },
      {
        header: this.translate.stream('Last Name'),
        field: 'lName',
        minWidth: 100,
      },
      {
        header: this.translate.stream('Company Name'),
        field: 'companyName',
        hide: true,
        minWidth: 120,
      },
      {
        header: this.translate.stream('Mobile No'),
        field: 'primaryMobileNo',
        minWidth: 120,
        width: '120px',
      },
      {
        header: this.translate.stream('Status'),
        field: 'status',
        minWidth: 120,
        width: '120px',
      },
      {
        header: this.translate.stream('Email'),
        field: 'email',
        minWidth: 120,
        width: '120px',
      },
       
      {
        header: this.translate.stream('FollowUpdate'),
        field: 'followUpDate',
        minWidth: 120,
        width: '120px',
      }, 
       {
        header: this.translate.stream('Remark'),
        field: 'remark',
        minWidth: 120,
        width: '120px',
      },  {
        header: this.translate.stream('Location'),
        field: 'location',
        minWidth: 120,
        width: '120px',
      },

       {
        header: this.translate.stream('Address'),
        field: 'address',
        minWidth: 120,
        width: '120px',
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
    dataSource = new MatTableDataSource<any>([]);
    selection = new SelectionModel<any>(true, []);
    isLoading = true;
    businessId: number = 0;
    businessSub!: Subscription;
    totalRecords = 0;
    pageSize = 10;
    page = 0;
    sortField = 'lead_mst.leadId';
    sortOrder = 'desc';
    searchTerm = '';
    filter: any = {};
    showFields = false;

     list: any[] = [];
   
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
    selectedRows = [];


  ngOnInit() {
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
      this.loadLeadList();
    });
  }

     // Toggle row selection
   toggleRow(row: any) {
    this.selection.toggle(row);
  }

  // Select or deselect all rows
  toggleAllRows(event: any) {
    if (event) {
      this.selection.select(...this.dataSource.data);
    } else {
      this.selection.clear();
    }
  }

  // Check if all rows are selected
  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  // Check if some but not all rows are selected
  isSomeSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected > 0 && numSelected < numRows;
  }

  loadLeadList() {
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
    this.leadService.getAllLeadPaging(params).subscribe((res) => {
      this.list = res.data;
      this.totalRecords = res.pagination.totalItems;
      this.page = res.pagination.currentPage - 1;
      this.pageSize = res.pagination.perPage;
      this.isLoading = false;
    });
  }

  filterSearch() {
    this.loadLeadList();
  }

  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
    this.loadLeadList();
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
    this.loadLeadList();
  }

  add() {
    this.router.navigate(['lead/add-lead']); // Change '/add-product' to the correct route
  }

  filters() {
    this.showFields = !this.showFields;
  }


  edit(record: any) {
    console.log(record);
    this.router.navigate(['/lead/add-lead', record.leadId], {
      state: { lead: record },
    });
  }


  options(value: any) {
    this.router.navigate(['/student/add-student'], { state: { lead: value } });
  }

  view(value: any) {
    const dialogRef = this.dialog.originalOpen(ViewLeadComponent, {
      width: '600px',
      data: value,  // Pass lead details to the View component
    });

    dialogRef.afterClosed().subscribe(() => {
      console.log('View dialog closed');
    });
  }


   delete(value: any) {
    this.leadService.deleteLead(value).subscribe((res) => {
      if (res.status) {
        this.toastservice.success('lead deleted successfully');

        // Filter out the deleted Student from the list
        this.dataSource.data = this.dataSource.data.filter(lead => lead.leadId !== value.leadId);

      } else {
        this.toastservice.error('Failed to delete Lead');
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
    this.loadLeadList();
  }

  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadLeadList();
  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadLeadList();
  }

showTodaysFollowUp() {
  const today = new Date();
  const todayString = today.toISOString().split('T')[0]; // YYYY-MM-DD

  // Set the filter for today's date
  this.filter.startDate = todayString;
  this.filter.endDate = todayString;

  // Reload the lead list with today's follow-ups
  this.loadLeadList();
}

showAllLeads() {
  // Clear any date filters
  this.filter.startDate = '';
  this.filter.endDate = '';

  // Reload the lead list to show all leads
  this.loadLeadList();
}


}
