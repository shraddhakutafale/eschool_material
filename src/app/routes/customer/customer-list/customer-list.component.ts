import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';

import { PageHeaderComponent } from '@shared';
import { CustomerService } from '../customer.service';
import { MatIconModule } from '@angular/material/icon';
import { AddCustomerComponent } from '../add-customer/add-customer.component';
import { ViewCustomerComponent } from '../view-customer/view-customer.component';
import { ToastrService } from 'ngx-toastr';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatSelectModule } from '@angular/material/select';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';

@Component({
  selector: 'app-customer-list',
  templateUrl: './customer-list.component.html',
  styleUrl: './customer-list.component.scss',
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatRadioModule,
    MatIconModule,
    MtxGridModule,
    PageHeaderComponent,
    MatSelectModule,
    MatPaginatorModule,
     MatCardModule,


  ],
})
export class CustomerListComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
    private readonly router = inject(Router);

  private readonly customerService = inject(CustomerService);
  private readonly toastService = inject(ToastrService);
  private readonly businessContext = inject(BusinessContextService);
    private readonly authService = inject(AuthService);



  columns: MtxGridColumn[] = [

    {
      header: this.translate.stream('Customer Code'),
      field: 'customerCode',
      sortable: true,
      minWidth: 100,
      width: '200px',
    },
    {
      header: this.translate.stream('Customer Name'),
      field: 'name',
      sortable: true,
      minWidth: 100,
      width: '200px',
    },
    {
      header: this.translate.stream('Mobile No'),
      field: 'mobileNo',
      sortable: true,
      minWidth: 200,
      width: '200px',
    },
    {
      header: this.translate.stream('Alternate Mobile No'),
      field: 'alternateMobileNo',
      sortable: true,
      minWidth: 200,
      width: '220px',
    },
    {
      header: this.translate.stream('Date of Birth'),
      field: 'dateOfBirth',
      minWidth: 150,
    },
    {
      header: this.translate.stream('Email Id'),
      field: 'emailId',
      minWidth: 150,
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
      minWidth: 180,
      width: '180px',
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
  sortField = 'customerId';
  sortOrder = 'desc';
  searchTerm = '';
  filter: any = {};
  showFields=false;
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
  columnResizable = false;


  ngOnInit() {
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
        this.loadCustomerList();
        this.isLoading = false;

    });
  }




  loadCustomerList() {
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
    this.customerService.getAllCustomerPaging(params).subscribe((res) => {
      this.list = res.data;
      this.totalRecords = res.pagination.totalItems;
      this.page = res.pagination.currentPage - 1;
      this.pageSize = res.pagination.perPage;
      this.isLoading = false;
    });
  }

  filterSearch() {

    this.loadCustomerList();
  }


  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
    this.loadCustomerList();
  }

  add() {
    this.router.navigate(['customer/add-customer']); // Change '/add-product' to the correct route
  }

  filters() {
    this.showFields = !this.showFields;  // Toggle the visibility of fields when the button is clicked
  }


  edit(record: any) {
    console.log(record);
    this.router.navigate(['/customer/add-customer', record.customerId], {
      state: { customer: record },
    });
  }

 view(value: any) {
    const dialogRef = this.dialog.originalOpen(ViewCustomerComponent, {
      width: '600px',
      data: value,  // Pass student details to the View component
    });

    dialogRef.afterClosed().subscribe(() => {
      console.log('View dialog closed');
    });
  }

  delete(value: any) {
    this.customerService.deletecustomer(value).subscribe((res) => {
      if (res.status) {
        this.toastService.success('Customer deleted successfully');
        this.loadCustomerList();
      } else {
        this.toastService.error('Failed to delete Customer');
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
    this.loadCustomerList();
  }

  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadCustomerList();
  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadCustomerList();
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
    this.loadCustomerList();
  }

}
