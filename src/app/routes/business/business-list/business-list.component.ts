import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { PageHeaderComponent } from '@shared';
import { TranslateService } from '@ngx-translate/core';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { ToastrService } from 'ngx-toastr';
import { AddBusinessComponent } from '../add-business/add-business.component';
import { UserService } from 'app/routes/user/user.service';

@Component({
  selector: 'app-business-list',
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
  templateUrl: './business-list.component.html',
  styleUrl: './business-list.component.scss',
})
export class BusinessListComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly toastService = inject(ToastrService);
  private readonly userService = inject(UserService);


  columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('Business Name'),
      field: 'businessName',
      sortable: true,
      minWidth: 150,
      width: '200px',
    },
    {
      header: this.translate.stream('Business Description'),
      field: 'businessDesc',
      sortable: true,
      minWidth: 150,
      width: '250px',
    },

    {
      header: this.translate.stream('Business Category'),
      field: 'businessCategoryId',
      sortable: true,
      minWidth: 150,
      width: '250px',
    },

    {
      header: this.translate.stream('Tenant'),
      field: 'tenantName',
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
    this.loadBusinessList();

    this.isLoading = false;
  }

  loadBusinessList() {
    this.userService.getAllBusinessPaging({}).subscribe(res => {
      this.list = res.data;
    });
  }



  add() {
    const dialogRef = this.dialog.originalOpen(AddBusinessComponent, {
      width: '800px',
      data: {},
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadBusinessList();
    });
  }

  edit(value: any) {
    const dialogRef = this.dialog.originalOpen(AddBusinessComponent, {
      width: '800px',
      data: value,
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadBusinessList();
    });
  }

  delete(value: any) {
    this.userService.deleteBusiness(value).subscribe(() => {
      this.loadBusinessList();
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
