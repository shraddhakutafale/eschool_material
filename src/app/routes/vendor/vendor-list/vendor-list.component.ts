import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { PageHeaderComponent } from '@shared';
import { VendorService } from 'app/routes/vendor.service';
import { VendorComponent } from '../vendor/vendor.component';
import { ToastrService } from 'ngx-toastr';
import { ViewVendorComponent } from '../view-vendor/view-vendor.component';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-vendor-list',
  templateUrl: './vendor-list.component.html',
  styleUrls: ['./vendor-list.component.scss'],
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




  ],
})
export class VendorListComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastrService);
  private readonly vendorService = inject(VendorService);

  columns: MtxGridColumn[] = [

    {
      header: this.translate.stream('Vendor Code'),
      field: 'vendorCode',
      sortable: true,
      minWidth: 100,
      width: '200px',
    },
    {
      header: this.translate.stream('Vendor Name'),
      field: 'name',
      sortable: true,
      minWidth: 100,
      width: '200px',
    },

    {
      header: this.translate.stream('Gender'),
      field: 'gender',
      sortable: true,
      minWidth: 100,
      width: '150px',
    },
    {
      header: this.translate.stream('Mobile No'),
      field: 'mobileNo',
      minWidth: 200,
      width: '150px',
    },
    {
      header: this.translate.stream('Alternate Mobile No'),
      field: 'alternateMobileNo',
      minWidth: 200,
      width: '220px',
    },
    {
      header: this.translate.stream('Date Of Birth'),
      field: 'dateOfBirth',
      minWidth: 150,
      width: '200px',
    },
    {
      header: this.translate.stream('Email Id'),
      field: 'emailId',
      minWidth: 150,
      width: '200px',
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

  totalRecords = 0;
  pageSize = 10;
  page = 0;
  sortField = 'vendorId';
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
    this.loadVendorList();
    this.isLoading = false;
  }



  loadVendorList() {
    this.isLoading = true;
    const params = {
      page: this.page + 1,  // API expects 1-based index
      perPage: this.pageSize,
      sortField: this.sortField,
      sortOrder: this.sortOrder,
      search: this.searchTerm,
      filter: this.filter,

    };
    this.vendorService.getAllVendorPaging(params).subscribe((res) => {
      this.list = res.data;
      this.totalRecords = res.pagination.totalItems;
      this.page = res.pagination.currentPage - 1;
      this.pageSize = res.pagination.perPage;
      this.isLoading = false;
    });
  }


  filterSearch() {
    this.loadVendorList();
  }

  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
    this.loadVendorList();
  }

  add() {
    this.router.navigate(['vendor/vendor']);
  }

  filters() {
    this.showFields = !this.showFields;  // Toggle the visibility of fields when the button is clicked
  }

  edit(record: any) {
    console.log(record);
    this.router.navigate(['/vendor/vendor', record.vendorId], {
      state: { vendor: record },
    });
  }

  view(value: any) {
    const dialogRef = this.dialog.originalOpen(ViewVendorComponent, {
      width: '800px',
      data: { ...value, isReadOnly: true }, // Pass isReadOnly flag
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadVendorList();
    });
  }

  delete(value: any) {
    this.vendorService.deleteVendor(value).subscribe((res) => {
      if (res.status) {
        this.toastService.success('Vendor deleted successfully');
        this.loadVendorList();
      } else {
        this.toastService.error('Failed to delete Vendor');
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
    this.loadVendorList();
  }

  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadVendorList();
  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadVendorList();
  }



  onDateRangeChange() {
    const today = new Date();
    if (this.filter.dateRange === 'today') {
      this.filter.startDate = this.filter.endDate = today.toISOString().split('T')[0];
    } else if (this.filter.dateRange === 'last7days') {
      const last7Days = new Date();
      last7Days.setDate(today.getDate() - 7);
      this.filter.startDate = last7Days.toISOString().split('T')[0];
      this.filter.endDate = today.toISOString().split('T')[0];
    } else if (this.filter.dateRange === 'last30days') {
      const last30Days = new Date();
      last30Days.setDate(today.getDate() - 30);
      this.filter.startDate = last30Days.toISOString().split('T')[0];
      this.filter.endDate = today.toISOString().split('T')[0];
    } else {
      this.filter.startDate = '';
      this.filter.endDate = '';
    }
  }


}
