import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '@shared';
import { ToastrService } from 'ngx-toastr';
import { MemberService } from '../member.service';
import { AddMemberComponent } from '../add-member/add-member.component';
import { ViewMemberComponent } from '../view-member/view-member.component';
import { CommonModule } from '@angular/common';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { Router, RouterModule } from '@angular/router';
import * as XLSX from 'xlsx';
import { MemberReceiptComponent } from '../member-receipt/member-receipt.component';
import { AuthService } from '@core';
@Component({
  selector: 'app-member-list',
  imports: [
    CommonModule,
    MatDialogModule,
    PageHeaderComponent,
    FormsModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatOptionModule,
    MtxGridModule,
    MatPaginatorModule,
    MatCardModule,

  ],
  templateUrl: './member-list.component.html',
  styleUrl: './member-list.component.scss'
})
export class MemberListComponent implements OnInit {
  private readonly translate = inject(TranslateService);
    private readonly dialog = inject(MtxDialog);
    private readonly MemberService = inject(MemberService);
    private readonly toastservice = inject(ToastrService);
    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);

    columns: MtxGridColumn[] = [
      {
        header: this.translate.stream('Type'),
        field: 'type',
        sortable: true,
        minWidth: 100,
        width: '100px',
      },
      {
        header: this.translate.stream('Full Name'),
        field: 'name',
        sortable: true,
        disabled: true,
        minWidth: 200,
        width: '250px',
      },
      {
        header: this.translate.stream('Mobile No'),
        field: 'mobileNo',
        minWidth: 100,
      },
      {
        header: this.translate.stream('Email'),
        field: 'email',
        minWidth: 100,
      },
      {
        header: this.translate.stream('Address'),
        field: 'address',
        minWidth: 100,
      },
      {
        header: this.translate.stream('Pincode'),
        field: 'pincode',
        hide: true,
        minWidth: 120,
      },
      {
        header: this.translate.stream('Fees'),
        field: 'fees',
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
        header: this.translate.stream('Created Date'),
        field: 'transactionDate',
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
          {
            type: 'icon',
            icon: 'receipt',  // You can use 'receipt' or 'description' as the document icon
            tooltip: this.translate.stream('view receipt'),  // Change tooltip to "View Receipt"
            click: (record) => this.viewReceipt(record),  // Call the function to view the receipt
          }
        ],
      },
    ];

    list: any[] = [];
    businessId: number = 0;
    isLoading = true;
    totalRecords = 0;
    pageSize = 10;
    page = 0;
    sortField = 'memberId';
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
    selectedRows = [];
    ngOnInit() {
      this.authService.user().subscribe((user) => {
        if (user) {
          this.businessId = user?.businessId || 0;
          this.loadMemberList();
        }
      });


    }


    loadMemberList() {
      this.isLoading = true;
    const params = {
      page: this.page + 1,  // API expects 1-based index
      perPage: this.pageSize,
      sortField: this.sortField,
      sortOrder: this.sortOrder,
      search: this.searchTerm,
      filter: this.filter,
      businessId: this.businessId
    };
    this.MemberService.getAllMemberPaging(params).subscribe((res) => {
      this.list = res.data;
      this.totalRecords = res.pagination.totalItems;
      this.page = res.pagination.currentPage - 1;
      this.pageSize = res.pagination.perPage;
      this.isLoading = false;
    });
    }

    filterSearch() {
      this.loadMemberList();
    }

    clearFilter() {
      this.searchTerm = '';
      this.filter = {};
      this.loadMemberList();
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
    this.loadMemberList();
  }


    // add() {
    //   const dialogRef = this.dialog.originalOpen(AddMemberComponent, {
    //     width: '800px',
    //     data: {},
    //   });

    //   dialogRef.afterClosed().subscribe((updatedMember) => {
    //     this.loadMemberList();
    //   });


    // }



    filters() {
      this.showFields = !this.showFields;  // Toggle the visibility of fields when the button is clicked
    }

    // Export to CSV logic
    // exportToCsv() {
    //   const csvHeader = ['Sr No', 'Name', 'Mobile No', 'Amount', 'Status', 'Date'];
    //   const dataToExport = this.selectedRows && this.selectedRows.length > 0 ? this.selectedRows : this.list;

    //   const csvRows = dataToExport.map((item, index) => [
    //     index + 1,
    //     item.name,
    //     item.mobileNo,
    //     item.fees,
    //     item.status,
    //     item.createdDate
    //   ].join(','));

    //   const csvContent = [csvHeader.join(','), ...csvRows].join('\n');

    //   const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    //   const link = document.createElement('a');
    //   if (link.download !== undefined) {
    //     const url = URL.createObjectURL(blob);
    //     link.setAttribute('href', url);
    //     link.setAttribute('download', 'members_list.csv');
    //     document.body.appendChild(link);
    //     link.click();
    //     document.body.removeChild(link);
    //   }
    // }

    exportToExcel(exportType: string = 'all') {
      const excelHeader = ['Sr No', 'Name', 'Mobile No','Type', 'Amount', 'Status', 'Date'];

      // Export either selected rows or the entire list
      const dataToExport = exportType === 'selected' && this.selectedRows?.length > 0
        ? this.selectedRows
        : this.list;

      // Prepare the data in a format suitable for Excel
      const excelData = dataToExport.map((item, index) => ({
        'Sr No': index + 1,
        'Name': item.name,
        'Mobile No': item.mobileNo,
        'Type': item.type,
        'Amount': item.fees,
        'Status': item.status,
        'Date': item.transactionDate
      }));

      // Create a new workbook and append the data
      const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excelData);
      const wb: XLSX.WorkBook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Member');

      // Export the workbook to Excel
      XLSX.writeFile(wb, 'member_list.xlsx');
    }

    add() {
      this.router.navigate(['member/add-member']); // Change '/add-product' to the correct route
    }


    edit(record: any) {
      console.log(record);
      this.router.navigate(['/member/add-member', record.memberId], {
        state: { member: record },
      });
    }

      view(value: any) {
              const dialogRef = this.dialog.originalOpen(ViewMemberComponent, {
                width: '800px',
                data: value,  // Pass student details to the View component
              });

              dialogRef.afterClosed().subscribe(() => {
                console.log('View dialog closed');
              });
            }

            delete(value: any) {
              this.MemberService.deletemember(value).subscribe((res) => {
                if (res.status) {
                  this.toastservice.success('Member deleted successfully');

                  // Filter out the deleted member from the list
                  this.list = this.list.filter(member => member.memberId !== value.memberId);


                } else {
                  this.toastservice.error('Failed to delete Member');
                }
              });
            }

            viewReceipt(value: any) {
              const dialogRef = this.dialog.originalOpen(MemberReceiptComponent, {
                width: '600px',
                data: value,  // Pass student details to the View component
              });

              dialogRef.afterClosed().subscribe(() => {
                console.log('View dialog closed');
              });
          }


            changeSelect(event: any) {
              this.selectedRows = event.selectedRows;
              console.log('Selected Rows:', this.selectedRows); // Log to debug
            }




            changeSort(e: any) {
              console.log(e);
              this.pageSize = e.pageSize;
              this.page = e.pageIndex;
              this.loadMemberList();
            }

            changePage(e: any) {
              console.log(e);
              this.pageSize = e.pageSize;
              this.page = e.pageIndex;
              this.loadMemberList();
            }

            changePageSize(e: any) {
              console.log(e);
              this.pageSize = e.pageSize;
              this.page = e.pageIndex;
              this.loadMemberList();
            }

}
