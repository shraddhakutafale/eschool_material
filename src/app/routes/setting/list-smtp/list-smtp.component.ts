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
import { AddSmtpComponent } from '../add-smtp/add-smtp.component';
import { SettingService } from '../setting.service';

@Component({
  selector: 'app-list-smtp',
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
  templateUrl: './list-smtp.component.html',
  styleUrl: './list-smtp.component.scss',
})
export class ListSmtpComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly toastService = inject(ToastrService);
  private readonly settingService = inject(SettingService);

  columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('Protocol'),
      field: 'protocol',
      sortable: true,
      minWidth: 100,
      width: '150px',
    },
    {
      header: this.translate.stream('SMTP Host'),
      field: 'smtpHost',
      sortable: true,
      minWidth: 150,
      width: '200px',
    },
    {
      header: this.translate.stream('SMTP Port'),
      field: 'smtpPort',
      sortable: true,
      minWidth: 100,
      width: '150px',
    },
    {
      header: this.translate.stream('From Email'),
      field: 'fromMail',
      sortable: true,
      minWidth: 200,
      width: '250px',
    },
    {
      header: this.translate.stream('SMTP User'),
      field: 'smtpUser',
      sortable: true,
      minWidth: 200,
      width: '250px',
    },
    {
      header: this.translate.stream('SMTP Password'),
      field: 'smtpPass',
      sortable: false,
      minWidth: 200,
      width: '250px',
    },
    {
      header: this.translate.stream('Updated By'),
      field: 'updUserId',
      sortable: true,
      minWidth: 150,
      width: '200px',
    },
    {
      header: this.translate.stream('Updated On'),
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
    this.loadSmtpList();
    this.isLoading = false;
  }

  loadSmtpList() {
    this.settingService.getAllSmtp().subscribe(res => {
      this.list = res.data;
    });
  }

  add() {
    const dialogRef = this.dialog.originalOpen(AddSmtpComponent, {
      width: '800px',
      data: {},
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadSmtpList();
    });
  }

  edit(value: any) {
    const dialogRef = this.dialog.originalOpen(AddSmtpComponent, {
      width: '800px',
      data: value,
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadSmtpList();
    });
  }

  delete(value: any) {
    this.settingService.deleteSmtp(value).subscribe(() => {
      this.loadSmtpList();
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
