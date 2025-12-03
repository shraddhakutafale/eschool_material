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
import { AddFirebaseComponent } from '../add-firebase/add-firebase.component';
import { SettingService } from '../setting.service';

@Component({
  selector: 'app-list-firebase',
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
  templateUrl: './list-firebase.component.html',
  styleUrl: './list-firebase.component.scss',
})
export class ListFirebaseComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly toastService = inject(ToastrService);
  private readonly settingservice = inject(SettingService);

  columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('Firebase Name'),
      field: 'firebaseName',
      sortable: true,
      minWidth: 150,
      width: '200px',
    },
    {
      header: this.translate.stream('API Key'),
      field: 'apiKey',
      sortable: true,
      minWidth: 150,
      width: '250px',
    },
    {
      header: this.translate.stream('Auth Domain'),
      field: 'authDomain',
      sortable: true,
      minWidth: 150,
      width: '250px',
    },
    {
      header: this.translate.stream('Project ID'),
      field: 'projectId',
      sortable: true,
      minWidth: 150,
      width: '200px',
    },
    {
      header: this.translate.stream('Storage Bucket'),
      field: 'storageBucket',
      sortable: true,
      minWidth: 150,
      width: '200px',
    },
    {
      header: this.translate.stream('Messaging Sender ID'),
      field: 'messagingSenderId',
      sortable: true,
      minWidth: 150,
      width: '200px',
    },
    {
      header: this.translate.stream('App ID'),
      field: 'appId',
      sortable: true,
      minWidth: 150,
      width: '200px',
    },
    {
      header: this.translate.stream('Business ID'),
      field: 'businessId',
      sortable: true,
      minWidth: 150,
      width: '200px',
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
    this.loadFirebaseList();
    this.isLoading = false;
  }

  loadFirebaseList() {
    this.settingservice.getAllFirebase().subscribe(res => {
      this.list = res.data;
    });
  }

  add() {
    const dialogRef = this.dialog.originalOpen(AddFirebaseComponent, {
      width: '800px',
      data: {},
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadFirebaseList();
    });
  }

  edit(value: any) {
    const dialogRef = this.dialog.originalOpen(AddFirebaseComponent, {
      width: '800px',
      data: value,
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadFirebaseList();
    });
  }

  delete(value: any) {
    this.settingservice.deleteFirebase(value).subscribe(() => {
      this.loadFirebaseList();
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
