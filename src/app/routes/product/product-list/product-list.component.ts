import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatPaginatorModule } from '@angular/material/paginator'; // ✅ module, not MatPaginator class

import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';

import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

import { PageHeaderComponent } from '@shared';
import { ProductService } from '../product.service';
import { AddProductComponent } from '../add-product/add-product.component';
import { ViewProductComponent } from '../view-product/view-product.component';
import { AddAssignComponent } from '../../order/add-assign/add-assign.component';
import { ImportExcelComponent } from '../import-excel/import-excel.component';

import { BusinessContextService } from 'app/routes/business-context.service';
import { AuthService } from '@core';
import { Subscription } from 'rxjs';
import { MatProgressSpinner } from "@angular/material/progress-spinner";

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    // Material
    MatButtonModule,
    MatCheckboxModule,
    MatRadioModule,
    MatIconModule,
    MatCardModule,
    MatSelectModule,
    MatPaginatorModule,
    // ng-matero
    MtxGridModule,
    // shared
    PageHeaderComponent,
    MatProgressSpinner
],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss'] // ✅ plural
})
export class ProductListComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);            // ✅ keep MtxDialog only
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly toastService = inject(ToastrService);
  private readonly businessContext = inject(BusinessContextService);
  private readonly authService = inject(AuthService);

  // ✅ state
  list: any[] = [];
  isLoading = true;
  businessId: number = 0;
  businessSub!: Subscription;
  totalRecords = 0;
  pageSize = 10;
  page = 0;
  sortField = 'itemTypeId';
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

  columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('Item Name'),
      field: 'itemName',
      sortable: true,
      disabled: true,
      minWidth: 200,
      width: '100px',
    },
    {
      header: this.translate.stream('Price'),
      field: 'mrp',
      minWidth: 100,
    },
    {
      header: this.translate.stream('Sku'),
      field: 'sku',
      minWidth: 100,
    },
     {
      header: this.translate.stream('tags'),
      field: 'tags',
      minWidth: 100,
    },
    {
      header: this.translate.stream('Barcode'),
      field: 'barcode',
      minWidth: 100,
    },
    {
      header: this.translate.stream('Created Date'),
      field: 'createdDate',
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

  ngOnInit() {
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
      this.loadProductList();
      this.isLoading = false;
    });
  }

  loadProductList() {
    this.isLoading = true;
    const params = {
      page: this.page + 1,      // API expects 1-based index
      perPage: this.pageSize,
      sortField: this.sortField,
      sortOrder: this.sortOrder,
      search: this.searchTerm,
      filter: this.filter,
      itemTypeId: 3,            // Filter by itemTypeId = 3
      businessId: Number(this.businessId) || 0
    };

    this.productService.getAllProductPaging(params).subscribe(
      (res: any) => {
        if (res && res.data) {
          this.list = res.data.filter((p: any) => Number(p.itemTypeId) === 3);
        } else {
          this.list = [];
        }

        if (res?.pagination) {
          this.totalRecords = res.pagination.totalItems ?? 0;
          this.page = (res.pagination.currentPage ?? 1) - 1;
          this.pageSize = res.pagination.perPage ?? this.pageSize;
        }

        this.isLoading = false;
      },
      (error: any) => {
        console.error('Error fetching products:', error);
        this.isLoading = false;
      }
    );
  }

  add() {
    this.router.navigate(['product/add-product']);
  }

  edit(value: any) {
    this.router.navigate(['/product/add-product', value.itemId], {
      state: { product: value },
    });
  }

  view(value: any) {
    const ref = this.dialog.originalOpen(ViewProductComponent, {
      width: '600px',
      data: value,
    });
    ref.afterClosed().subscribe(() => {});
  }

  assign() {
    const ref = this.dialog.originalOpen(AddAssignComponent, {
      width: '600px',
      data: {},
    });
    ref.afterClosed().subscribe(() => {});
  }

  delete(record: any) {
    this.productService.deleteproduct(record).subscribe(() => {
      this.toastService.success('Product deleted successfully');
      this.loadProductList();
    });
  }

  filters() {
    this.showFields = !this.showFields;
  }

  filterSearch() {
    this.loadProductList();
  }

  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
    this.loadProductList();
  }

  changeSelect(e: any) {
    console.log(e);
  }

  changeSort(e: any) {
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadProductList();
  }

  changePage(e: any) {
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadProductList();
  }

  changePageSize(e: any) {
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadProductList();
  }

  onDateRangeChange() {
    const today = new Date();
    const todayString = today.toISOString().split('T')[0];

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
    } else {
      this.filter.startDate = '';
      this.filter.endDate = '';
    }

    this.loadProductList();
  }

  // addExcel() {
  //   const ref = this.dialog.originalOpen(ImportExcelComponent, {
  //     width: '600px',
  //     disableClose: true,
  //     data: {}
  //   });

  //   ref.afterClosed().subscribe((result) => {
  //     if (result) {
  //       console.log('Excel imported successfully!', result);
  //       this.loadProductList();
  //     }
  //   });
  // }

  addExcel() {
  this.loadingExcel = true; // Show loader immediately

  const ref = this.dialog.originalOpen(ImportExcelComponent, {
    width: '600px',
    disableClose: true,
    data: {}
  });

  ref.afterClosed().subscribe((result) => {
    this.loadingExcel = false; // Hide loader after dialog closes

    if (result) {
      console.log('Excel imported successfully!', result);
      this.loadProductList(); // Refresh list after successful import
    }
  });
}


}
