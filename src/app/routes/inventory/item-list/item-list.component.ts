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
import { CourseService } from 'app/routes/course/course.service';
import { AddItemComponent } from '../add-item/add-item.component';
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '@shared';
import { InventoryService } from '../inventory.service';
import { AddItemCategoryComponent } from '../add-item-category/add-item-category.component';
import { ToastrService } from 'ngx-toastr';
import { ViewItemComponent } from '../view-item/view-item.component';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';

@Component({
  selector: 'app-item-list',
  imports: [
    MatDialogModule,
    PageHeaderComponent,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatOptionModule,
    MtxGridModule
  ],
  templateUrl: './item-list.component.html',
  styleUrl: './item-list.component.scss'
})
export class ItemListComponent implements OnInit {
  private readonly translate = inject(TranslateService);
    private readonly dialog = inject(MtxDialog);
    private readonly inventoryService = inject(InventoryService);
    private readonly toastservice = inject(ToastrService);
      private readonly businessContext = inject(BusinessContextService);
        private readonly authService = inject(AuthService);




    columns: MtxGridColumn[] = [
      {
        header: this.translate.stream('item.itemName'),
        field: 'itemName',
        sortable: true,
        minWidth: 100,
        width: '200px',
      },
      {
        header: this.translate.stream('item.categoryName'),
        field: 'categoryName',
        sortable: true,
        disabled: true,
        minWidth: 200,
        width: '200px',
      },
      {
        header: this.translate.stream('course.price'),
        field: 'price',
        minWidth: 100,
      },
      {
        header: this.translate.stream('course.discount'),
        field: 'discount',
        minWidth: 100,
      },
      {
        header: this.translate.stream('course.startDate'),
        field: 'startDate',
        minWidth: 100,
      },
      {
        header: this.translate.stream('course.duration'),
        field: 'duration',
        hide: true,
        minWidth: 120,
      },
      {
        header: this.translate.stream('course.finalPrice'),
        field: 'finalPrice',
        minWidth: 120,
        width: '120px',
      },
      {
        header: this.translate.stream('Created Date'),
        field: 'createdDate',
        minWidth: 150,
        width: '150px',
      },
      {
        header: this.translate.stream('course.operation'),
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
    multiSelectable = true;
    rowSelectable = true;
    hideRowSelectionCheckbox = false;
    showToolbar = true;
    columnHideable = true;
    columnSortable = true;
    columnPinnable = true;
    rowHover = false;
    rowStriped = false;
    showPaginator = true;
    expandable = false;
    columnResizable = false;


  ngOnInit() {
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
        this.loadItemList();
        this.isLoading = false;

    });
  }

    loadItemList() {
      this.inventoryService.getAllItem().subscribe((res) => {
      const params = {
      businessId: parseInt(this.businessId as any, 10) || 0
      };
        this.list = res.data;
      });
    }

    add() {
      const dialogRef = this.dialog.originalOpen(AddItemComponent, {
        width: '800px',
        data: {},
      });

      dialogRef.afterClosed().subscribe((updatedItem) => {
        this.loadItemList();
      });
    }

    edit(value: any) {
      const dialogRef = this.dialog.originalOpen(AddItemComponent, {
        width: '800px',
        data: value,

      });

      dialogRef.afterClosed().subscribe((updatedItem) => {
        this.loadItemList();
      });
    }

      view(value: any) {
          const dialogRef = this.dialog.originalOpen(ViewItemComponent, {
            width: '600px',
            data: value,  // Pass student details to the View component
          });

          dialogRef.afterClosed().subscribe(() => {
            console.log('View dialog closed');
          });
        }

    addItemCategory() {
      const dialogRef = this.dialog.originalOpen(AddItemCategoryComponent, {
        data: {},
      });

      dialogRef.afterClosed().subscribe(() => {
        this.loadItemList();
      });
    }

    delete(value: any) {
      this.inventoryService.deleteitem(value).subscribe((res: { status: any; }) => {
        if (res.status) {
          this.toastservice.success('Item deleted successfully');

          // Filter out the deleted Business from the list
          this.list = this.list.filter(item => item.iteamId !== value.itemId);


        } else {
          this.toastservice.error('Failed to delete Item');
        }
      });
    }



    changeSelect(e: any) {
      console.log(e);
    }

    changeSort(e: any) {
      console.log(e);
    }

    enableRowExpandable() {
      this.columns[0].showExpand = this.expandable;
    }
}
