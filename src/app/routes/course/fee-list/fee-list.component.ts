import { Component, inject, OnInit } from '@angular/core';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { CourseService } from '../course.service';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { AddFeeComponent } from '../add-fee/add-fee.component';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '@shared';
import { ViewFeeComponent } from '../view-fee/view-fee.component';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';

@Component({
  selector: 'app-fee-list',
  imports: [
    FormsModule,
    CommonModule,

    MatButtonModule,
    MatCheckboxModule,
    MatRadioModule,
    MatIconModule,
    MtxGridModule,
    PageHeaderComponent,
    MatPaginatorModule,
    MatCardModule,
  ],
  templateUrl: './fee-list.component.html',
  styleUrl: './fee-list.component.scss',
})
export class FeeListComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly toastService = inject(ToastrService);
  private readonly dialog = inject(MtxDialog);
  private readonly courseService = inject(CourseService);
  private readonly businessContext = inject(BusinessContextService);
  private readonly authService = inject(AuthService);
  


  columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('PerticularName'),
      field: 'perticularName',
      sortable: true,
      minWidth: 100,
      width: '200px',
    },
    {
      header: this.translate.stream('Amount'),
      field: 'amount',
      sortable: true,
      disabled: true,
      minWidth: 200,
      width: '100px',
    },

    {
      header: this.translate.stream('operation'),
      field: 'operation',
      minWidth: 140,
      width: '140px',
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
  sortField = 'feeId';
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

        this.loadFeeList();

      
    });
  }

  loadFeeList() {
    this.isLoading = true;
    const params = {
      page: this.page + 1, // API expects 1-based index
      perPage: this.pageSize,
      sortField: this.sortField,
      sortOrder: this.sortOrder,
      search: this.searchTerm,
      filter: this.filter,
     businessId: parseInt(this.businessId as any, 10) || 0,


    };
    this.courseService.getAllFeePaging(params).subscribe((res) => {
      const params = {
    };
      this.list = res.data;
      this.totalRecords = res.pagination.totalItems;
      this.page = res.pagination.currentPage - 1;
      this.pageSize = res.pagination.perPage;
      this.isLoading = false;
    });
  }

  add() {
    const dialogRef = this.dialog.originalOpen(AddFeeComponent, {
      width: '800px',
      data: {},
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadFeeList();
    });
  }

  filterSearch() {
    this.loadFeeList();
  }

  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
    this.loadFeeList();
  }


  filters() {
    this.showFields = !this.showFields;  // Toggle the visibility of fields when the button is clicked
  }

  edit(value: any) {
    const dialogRef = this.dialog.originalOpen(AddFeeComponent, {
      width: '800px',
      data: value,
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadFeeList();
    });
  }

  view(value: any) {
    const dialogRef = this.dialog.originalOpen(ViewFeeComponent, {
      width: '600px',
      data: value, // Pass student details to the View component
    });

    dialogRef.afterClosed().subscribe(() => {
      console.log('View dialog closed');
    });
  }

  delete(value: any) {
    this.courseService.deletefee(value).subscribe(res => {
      if (res.status) {
        this.toastService.success('Fee deleted successfully');
        this.loadFeeList();

        // Filter out the deleted Fee from the list
        this.list = this.list.filter(fee => fee.feeId !== value.feeId);
      } else {
        this.toastService.error('Failed to delete Fee');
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
    this.loadFeeList();
  }




  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadFeeList();
  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadFeeList();
  }

}
