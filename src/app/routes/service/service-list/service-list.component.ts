import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';

import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '@shared';
import { ToastrService } from 'ngx-toastr';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';

import { Router } from '@angular/router';
import { ServiceService } from '../service.service';
import { ViewServiceComponent } from '../view-service/view-service.component';
import { AddServiceComponent } from '../add-service/add-service.component';
import { ProductService } from 'app/routes/product/product.service';
import { MatPaginator } from '@angular/material/paginator';
import { MatCardContent, MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { MatSelectModule } from '@angular/material/select';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core/authentication/auth.service';
@Component({
  selector: 'app-service-list',
  imports: [
        CommonModule,
        FormsModule,
        MatButtonModule,
        MatCheckboxModule,
        MatRadioModule,
        MatIconModule,
        MtxGridModule,
        PageHeaderComponent,
        MatPaginator,
        MatCardModule,
        MatCardContent,
        MatSelectModule

  ],
  templateUrl: './service-list.component.html',
  styleUrl: './service-list.component.scss'
})
export class ServiceListComponent implements OnInit{
  private readonly translate = inject(TranslateService);
    private readonly dialog = inject(MtxDialog);
    private readonly router = inject(Router);
    private readonly serviceService = inject(ServiceService);
    private readonly toastService = inject(ToastrService);
    private readonly productService = inject(ProductService);
    private readonly businessContext = inject(BusinessContextService);
      private readonly authService = inject(AuthService);
    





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
            width: '100px',
          },
          {
            header: this.translate.stream('Sku'),
            field: 'sku',
            minWidth: 100,
            width: '100px',
          },
          // {
          //   header: this.translate.stream('Barcode'),
          //   field: 'barcode',
          //   minWidth: 100,
          // },
          // {
          //   header: this.translate.stream('discount'),
          //   field: 'discount',
          //   minWidth: 100,
          // },
          // {
          //   header: this.translate.stream('discountType'),
          //   field: 'discountType',
          //   minWidth: 100,
          // },
          // {
          //   header: this.translate.stream('itemCategoryId'),
          //   field: 'itemCategoryId',
          //   minWidth: 100,
          // },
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


    ngOnInit() {
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
      this.loadServiceList();
    });
  }
  


        loadServiceList() {
          this.isLoading = true;
          const params = {
            page: this.page + 1,  // API expects 1-based index
            perPage: this.pageSize,
            sortField: this.sortField,
            sortOrder: this.sortOrder,
            search: this.searchTerm,
            filter: this.filter,
            itemTypeId: 1,  // Filter by itemTypeId = 1 (Course)
            businessId: parseInt(this.businessId as any, 10) || 0

          };

          this.productService.getAllProductPaging(params).subscribe(
            (res: any) => {
              console.log('API Response:', res);  // Log the entire API response

              if (res && res.data) {
                // Apply the filtering logic here (example: filter based on itemTypeId)
                // this.list = res.data.filter((product: { itemTypeId: any; }) => Number(product.itemTypeId) === 2);

                this.list = res.data;
                console.log('Filtered Products (itemTypeId = 2):', this.list);  // Log the filtered products
              } else {
                console.log('No products found or empty data.');
              }

              // Handle pagination info
              this.totalRecords = res.pagination.totalItems;
              this.page = res.pagination.currentPage - 1;
              this.pageSize = res.pagination.perPage;

              this.isLoading = false;
            },
            (error: any) => {
              console.error('Error fetching products:', error);
              this.isLoading = false;  // Stop loading on error
            }
          );
        }


        add() {
          this.router.navigate(['service/add-service']); // Change '/add-product' to the correct route
        }


        edit(record: any) {
          console.log(record);
        //  this.router.navigateByUrl('service/add-service')
          this.router.navigate(['/service/add-service', record.itemId], {
            state: { service: record },
          });
        }

        // edit(value: any) {
        //   console.log(value);
        //   const dialogRef = this.dialog.originalOpen(AddProductComponent, {
        //     width: '800px',
        //     data: value,

        //   });

        //   dialogRef.afterClosed().subscribe((updatedProduct) => {
        //     this.loadProductList();
        //   });
        // }



        view(value: any) {
          const dialogRef = this.dialog.originalOpen(ViewServiceComponent, {
            width: '600px',
            data: value,  // Pass student details to the View component
          });

          dialogRef.afterClosed().subscribe(() => {
            console.log('View dialog closed');
          });
        }


        delete(record: any) {
          this.serviceService.deleteService(record).subscribe(() => {
            this.toastService .success('Service deleted successfully');
            this.loadServiceList();
          });
        }


        filters(){
          this.showFields = !this.showFields;  // Toggle the visibility of fields when the button is clicked

        }

        filterSearch() {
          this.loadServiceList();
        }

        clearFilter() {
          this.searchTerm = '';
          this.filter = {};
          this.loadServiceList();
        }



        changeSelect(e: any) {
          console.log(e);
        }

        changeSort(e: any) {
          console.log(e);
          this.pageSize = e.pageSize;
          this.page = e.pageIndex;
          this.loadServiceList();
        }

        changePage(e: any) {
          console.log(e);
          this.pageSize = e.pageSize;
          this.page = e.pageIndex;
          this.loadServiceList();
        }

        changePageSize(e: any) {
          console.log(e);
          this.pageSize = e.pageSize;
          this.page = e.pageIndex;
          this.loadServiceList();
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
