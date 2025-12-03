import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule, MatCardContent } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator } from '@angular/material/paginator';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '@core';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridModule, MtxGridColumn } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { PageHeaderComponent } from '@shared';
import { BusinessContextService } from 'app/routes/business-context.service';
import { InventoryService } from 'app/routes/inventory/inventory.service';
import { AddAssignComponent } from 'app/routes/order/add-assign/add-assign.component';
import { ProductService } from 'app/routes/product/product.service';
import { ViewProductComponent } from 'app/routes/product/view-product/view-product.component';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { CourseService } from '../course.service';

@Component({
  selector: 'app-course-group-list',
  imports: [
              CommonModule,
              FormsModule,
              ReactiveFormsModule,
              MatButtonModule,
              MatCheckboxModule,
              MatRadioModule,
              MatIconModule,
              MtxGridModule,
              PageHeaderComponent,
              RouterModule,
              MatPaginator,
              MatCardModule,
              MatCardContent,
              MatSelectModule,
                  MtxGridModule, // ✅ Make sure this is here

  ],
  templateUrl: './course-group-list.component.html',
  styleUrl: './course-group-list.component.scss'
})
export class CourseGroupListComponent {
  private readonly translate = inject(TranslateService);
    private readonly dialog = inject(MtxDialog);
    private readonly router = inject(Router);
    private readonly productService = inject(ProductService);
    private readonly toastService = inject(ToastrService);
    private readonly courseService = inject(CourseService);
    private readonly businessContext = inject(BusinessContextService);
    private readonly authService = inject(AuthService);
    





          columns: MtxGridColumn[] = [

            {
              header: this.translate.stream('Category Name'),
              field: 'itemCategoryName',
              sortable: true,
              disabled: true,
              minWidth: 200,
              width: '100px',
            },
            {
              header: this.translate.stream('Gst'),
              field: 'gstTax',
              minWidth: 100,
            },
            {
              header: this.translate.stream('HSN Code'),
              field: 'hsnCode',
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


          itemCategories: any[]=[];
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

                this.loadItemCategories();

                this.isLoading = false;
            });
            }
         
          



          // loadItemCategories() {
          //   this.isLoading = true;
          //   const params = {
          //     page: this.page + 1,  // API expects 1-based index
          //     perPage: this.pageSize,
          //     sortField: this.sortField,
          //     sortOrder: this.sortOrder,
          //     search: this.searchTerm,
          //     filter: this.filter,
          //     itemTypeId: 3,  // Filter by itemTypeId = 1 (Course)
          //   };

          //   this.productService.getAllProductPaging(params).subscribe(
          //     (res: any) => {
          //       console.log('API Response:', res);  // Log the entire API response

          //       if (res && res.data) {
          //         // Apply the filtering logic here (example: filter based on itemTypeId)
          //         this.list = res.data.filter((product: { itemTypeId: any; }) => Number(product.itemTypeId) === 3);

          //         console.log('Filtered Products (itemTypeId = 3):', this.list);  // Log the filtered products
          //       } else {
          //         console.log('No products found or empty data.');
          //       }

          //       // Handle pagination info
          //       this.totalRecords = res.pagination.totalItems;
          //       this.page = res.pagination.currentPage - 1;
          //       this.pageSize = res.pagination.perPage;

          //       this.isLoading = false;
          //     },
          //     (error: any) => {
          //       console.error('Error fetching products:', error);
          //       this.isLoading = false;  // Stop loading on error
          //     }
          //   );
          // }

          add() {
            this.router.navigate(['course/add-course-group']); // Change '/add-product' to the correct route
          }

          edit(value: any) {
            console.log(value);
          //  this.router.navigateByUrl('product/add-product')
            this.router.navigate(['/course/add-course-group', value.itemCategoryId], {
              state: { category: value },
            });
          }




          view(value: any) {
            const dialogRef = this.dialog.originalOpen(ViewProductComponent, {
              width: '600px',
              data: value,  // Pass student details to the View component
            });

            dialogRef.afterClosed().subscribe(() => {
              console.log('View dialog closed');
            });
          }

          assign(){
            const dialogRef = this.dialog.originalOpen(AddAssignComponent, {
              width: '600px',
              data: {},  // Pass student details to the View component
            });

            dialogRef.afterClosed().subscribe(() => {
              console.log('View dialog closed');
            });

          }




          delete(record: any) {
            this.productService.deleteCategory(record).subscribe(() => {
              this.loadItemCategories();
            });
          }


          filters(){
            this.showFields = !this.showFields;  // Toggle the visibility of fields when the button is clicked

          }

          filterSearch() {
            this.loadItemCategories();
          }

          clearFilter() {
            this.searchTerm = '';
            this.filter = {};
            this.loadItemCategories();
          }


          changeSelect(e: any) {
            console.log(e);
          }

          changeSort(e: any) {
            console.log(e);
            this.pageSize = e.pageSize;
            this.page = e.pageIndex;
            this.loadItemCategories();
          }

          changePage(e: any) {
            console.log(e);
            this.pageSize = e.pageSize;
            this.page = e.pageIndex;
            this.loadItemCategories();
          }

          changePageSize(e: any) {
            console.log(e);
            this.pageSize = e.pageSize;
            this.page = e.pageIndex;
            this.loadItemCategories();
          }


    // onDateRangeChange() {
    //   const today = new Date();
    //   if (this.filter.dateRange === 'today') {
    //     this.filter.startDate = this.filter.endDate = today.toISOString().split('T')[0];
    //   } else if (this.filter.dateRange === 'last7days') {
    //     const last7Days = new Date();
    //     last7Days.setDate(today.getDate() - 7);
    //     this.filter.startDate = last7Days.toISOString().split('T')[0];
    //     this.filter.endDate = today.toISOString().split('T')[0];
    //   } else if (this.filter.dateRange === 'last30days') {
    //     const last30Days = new Date();
    //     last30Days.setDate(today.getDate() - 30);
    //     this.filter.startDate = last30Days.toISOString().split('T')[0];
    //     this.filter.endDate = today.toISOString().split('T')[0];
    //   } else {
    //     this.filter.startDate = '';
    //     this.filter.endDate = '';
    //   }
    // }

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
      this.loadItemCategories();
    }

    loadItemCategories(): void {
      this.courseService. getAllItemCategory().subscribe((response: any) => {
        // Filter categories where itemTypeId is 3
        this.itemCategories = response.data.filter(item => item.itemTypeId == 1);
        console.log(this.itemCategories);
      });
    }



}
