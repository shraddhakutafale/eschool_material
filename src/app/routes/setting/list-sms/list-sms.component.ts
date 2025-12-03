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
import { AddSmsComponent } from '../add-sms/add-sms.component';
import { SettingService } from '../setting.service';

@Component({
  selector: 'app-list-sms',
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
  templateUrl: './list-sms.component.html',
  styleUrl: './list-sms.component.scss',
})
export class ListSmsComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly toastService = inject(ToastrService);
  private readonly settingService = inject(SettingService);

  columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('Template ID'),
      field: 'templateId',
      sortable: true,
      minWidth: 150,
      width: '200px',
    },
    {
      header: this.translate.stream('SMS Gateway URL'),
      field: 'smsGatewayUrl',
      sortable: true,
      minWidth: 200,
      width: '250px',
    },
    {
      header: this.translate.stream('Auth Key'),
      field: 'authkey',
      sortable: true,
      minWidth: 150,
      width: '250px',
    },
    {
      header: this.translate.stream('API Element'),
      field: 'apiElement',
      sortable: true,
      minWidth: 150,
      width: '250px',
    },
    {
      header: this.translate.stream('Updated User ID'),
      field: 'updUserId',
      sortable: true,
      minWidth: 150,
      width: '200px',
    },
    {
      header: this.translate.stream('Updated Date Time'),
      field: 'updDatetime',
      sortable: true,
      minWidth: 200,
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
    this.loadSmsList();
    this.isLoading = false;
  }

  loadSmsList() {
    this.settingService.getAllSms().subscribe(res => {
      this.list = res.data;
    });
  }

  add() {
    const dialogRef = this.dialog.originalOpen(AddSmsComponent, {
      width: '800px',
      data: {},
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadSmsList();
    });
  }

  edit(value: any) {
    const dialogRef = this.dialog.originalOpen(AddSmsComponent, {
      width: '800px',
      data: value,
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadSmsList();
    });
  }

  delete(value: any) {
    this.settingService.deleteSms(value).subscribe(() => {
      this.loadSmsList();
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
