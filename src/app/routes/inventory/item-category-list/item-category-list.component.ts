import { Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { PageHeaderComponent } from '@shared';
import { InventoryService } from '../inventory.service';
import { AddItemCategoryComponent } from '../add-item-category/add-item-category.component';

@Component({
  selector: 'app-item-category-list',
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
  templateUrl: './item-category-list.component.html',
  styleUrl: './item-category-list.component.scss'
})
export class ItemCategoryListComponent implements OnInit {
  private readonly translate = inject(TranslateService);
      private readonly dialog = inject(MtxDialog);
      private readonly inventoryService = inject(InventoryService);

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
          width: '100px',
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
          header: this.translate.stream('course.operation'),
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
        this.loadItemList();
        this.isLoading = false;

      }

      loadItemList() {
        this.inventoryService.getAllItem().subscribe((res) => {
          this.list = res.data;
        });
      }

      add() {
        this.dialog.originalOpen(AddItemCategoryComponent, {
          width: '800px',
          data: { record: {} },
        });
      }

      addItemCategory() {
        this.dialog.originalOpen(AddItemCategoryComponent, {
          width: '800px',
          data: { record: {} },
        });
      }

      edit(value: any) {
        const dialogRef = this.dialog.originalOpen(AddItemCategoryComponent, {
          width: '800px',
          data: { record: value },
        });

        dialogRef.afterClosed().subscribe(() => console.log('The dialog was closed'));
      }

      delete(value: any) {
        this.dialog.alert(`You have deleted ${value.courseId}!`);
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
