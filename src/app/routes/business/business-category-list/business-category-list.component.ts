import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { UserService } from 'app/routes/user/user.service';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { PageHeaderComponent } from '@shared';
import { TranslateService } from '@ngx-translate/core';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { ToastrService } from 'ngx-toastr';
import { AddTenantComponent } from 'app/routes/user/add-tenant/add-tenant.component';

@Component({
  selector: 'app-business-category-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatRadioModule,
    MatIconModule,
    MtxGridModule,
    PageHeaderComponent,
  ],
  templateUrl: './business-category-list.component.html',
  styleUrl: './business-category-list.component.scss',
})
export class BusinessCategoryListComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly toastService = inject(ToastrService);
  private readonly userService = inject(UserService);

  columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('Tenant Name'),
      field: 'tenantName',
      sortable: true,
      minWidth: 150,
      width: '200px',
    },
    {
      header: this.translate.stream('Database Name'),
      field: 'databaseName',
      sortable: true,
      minWidth: 150,
      width: '200px',
    },
    {
      header: this.translate.stream('Username'),
      field: 'username',
      sortable: true,
      minWidth: 150,
      width: '200px',
    },
    {
      header: this.translate.stream('Password'),
      field: 'password',
      sortable: true,
      minWidth: 150,
      width: '200px',
    },
    {
      header: this.translate.stream('Host URL'),
      field: 'hostUrl',
      sortable: true,
      minWidth: 150,
      width: '250px',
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
          tooltip: this.translate.stream('Edit'),
          click: record => this.edit(record),
        },
        {
          type: 'icon',
          color: 'warn',
          icon: 'delete',
          tooltip: this.translate.stream('Delete'),
          pop: {
            title: this.translate.stream('Confirm Delete'),
            closeText: this.translate.stream('Close'),
            okText: this.translate.stream('OK'),
          },
          click: record => this.delete(record),
        },
        {
          type: 'icon',
          color: 'warn',
          icon: 'refresh',
          tooltip: this.translate.stream('Generate Database'),
          pop: {
            title: this.translate.stream('Confirm Generate Database'),
            closeText: this.translate.stream('Close'),
            okText: this.translate.stream('OK'),
          },
          click: record => this.generateDatabase(record),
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
    this.loadTenantList();
    this.isLoading = false;
  }

  loadTenantList() {
    this.userService.getAllTenant({}).subscribe(res => {
      this.list = res.data;
      console.log(this.list);

    });
  }

  add() {
    const dialogRef = this.dialog.originalOpen(AddTenantComponent, {
      width: '800px',
      data: {},
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadTenantList();
    });
  }

  edit(value: any) {
    const dialogRef = this.dialog.originalOpen(AddTenantComponent, {
      width: '800px',
      data: value,
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadTenantList();
    });
  }

  delete(value: any) {
    this.userService.deleteTenant(value).subscribe(() => {
      this.loadTenantList();
    });
  }

  generateDatabase(value: any) {
    this.userService.generateDatabase(value).subscribe(() => {
      this.loadTenantList();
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
