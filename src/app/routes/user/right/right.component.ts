import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { UserService } from '../user.service';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { PageHeaderComponent } from '@shared';
import { TranslateService } from '@ngx-translate/core';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { ToastrService } from 'ngx-toastr';
import { AddRoleComponent } from '../add-role/add-role.component';
import { AddRightComponent } from '../add-right/add-right.component';
import { MatCard, MatCardContent } from "@angular/material/card";
import { MatPaginator } from "@angular/material/paginator";

@Component({
  selector: 'app-right',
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
    MatCard,
    MatCardContent,
    MatPaginator
],
  templateUrl: './right.component.html',
  styleUrl: './right.component.scss',
})
export class RightComponent implements OnInit {
  // private readonly translate = inject(TranslateService);
  // private readonly dialog = inject(MtxDialog);
  // private readonly toastService = inject(ToastrService);
  // private readonly userService = inject(UserService);

  // columns: MtxGridColumn[] = [
  //   {
  //     header: this.translate.stream('RightName'),
  //     field: 'rightName',
  //     sortable: true,
  //     minWidth: 100,
  //     width: '200px',
  //   },
  //   {
  //     header: this.translate.stream('RightLabel'),
  //     field: 'rightLabel',
  //     sortable: true,
  //     minWidth: 150,
  //     width: '200px',
  //   },
  //   {
  //     header: this.translate.stream('IconUrl'),
  //     field: 'iconUrl',
  //     sortable: true,
  //     minWidth: 100,
  //     width: '200px',
  //     type: 'image',
  //   },
  //   {
  //     header: this.translate.stream('Route'),
  //     field: 'route',
  //     sortable: true,
  //     minWidth: 150,
  //     width: '200px',
  //   },
  //   {
  //     header: this.translate.stream('operation'),
  //     field: 'operation',
  //     minWidth: 200,
  //     width: '200px',
  //     pinned: 'right',
  //     type: 'button',
  //     buttons: [
  //       {
  //         type: 'icon',
  //         icon: 'edit',
  //         tooltip: this.translate.stream('edit'),
  //         click: record => this.edit(record),
  //       },
  //       {
  //         type: 'icon',
  //         color: 'warn',
  //         icon: 'delete',
  //         tooltip: this.translate.stream('delete'),
  //         pop: {
  //           title: this.translate.stream('confirm_delete'),
  //           closeText: this.translate.stream('close'),
  //           okText: this.translate.stream('ok'),
  //         },
  //         click: record => this.delete(record),
  //       },
  //     ],
  //   },
  // ];

  // list: any[] = [];
  // isLoading = true;

  // multiSelectable = true;
  // rowSelectable = true;
  // hideRowSelectionCheckbox = false;
  // showToolbar = true;
  // columnHideable = true;
  // columnSortable = true;
  // columnPinnable = true;
  // rowHover = false;
  // rowStriped = false;
  // showPaginator = false;
  // expandable = false;
  // columnResizable = false;

  // ngOnInit() {
  //   this.loadRightList();
  //   this.isLoading = false;
  // }

  // loadRightList() {
  //   this.userService.getAllRight({}).subscribe(res => {
  //     this.list = res.data;
  //   });
  // }

  // add() {
  //   const dialogRef = this.dialog.originalOpen(AddRightComponent, {
  //     width: '800px',
  //     data: {},
  //   });

  //   dialogRef.afterClosed().subscribe(() => {
  //     this.loadRightList();
  //   });
  // }

  // edit(value: any) {
  //   const dialogRef = this.dialog.originalOpen(AddRightComponent, {
  //     width: '800px',
  //     data: value,
  //   });

  //   dialogRef.afterClosed().subscribe(() => {
  //     this.loadRightList();
  //   });
  // }

  // delete(value: any) {
  //   this.userService.deleteRight(value).subscribe(() => {
  //     this.loadRightList();
  //   });
  // }

  // changeSelect(e: any) {
  //   console.log(e);
  // }

  // changeSort(e: any) {
  //   console.log(e);
  // }

  // enableRowExpandable() {
  //   this.columns[0].showExpand = this.expandable;
  // }

private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly toastService = inject(ToastrService);
  private readonly userService = inject(UserService);

  // ✅ Grid column setup
  columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('RightName'),
      field: 'rightName',
      sortable: true,
      minWidth: 100,
      width: '200px',
    },
    {
      header: this.translate.stream('RightLabel'),
      field: 'rightLabel',
      sortable: true,
      minWidth: 150,
      width: '200px',
    },
    {
      header: this.translate.stream('IconUrl'),
      field: 'iconUrl',
      sortable: true,
      minWidth: 100,
      width: '200px',
      type: 'image',
    },
    {
      header: this.translate.stream('Route'),
      field: 'route',
      sortable: true,
      minWidth: 150,
      width: '200px',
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

  // ✅ Variables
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
  showFields = false;
  totalCount = 0;

  sortField = 'rightId';
  sortOrder = 'desc';
  totalRecords = 0;
pageSize = 10;
page = 0;

  // ✅ Filter object
  filter = {
    rightName: '',
    rightLabel: '',
    iconUrl: '',
    route: ''
  };

  ngOnInit() {
    this.loadRightList();
  }

  loadRightList() {
  this.isLoading = true;

  this.userService.getAllRight({}).subscribe({
    next: (res: any) => {
      const allData = res.data || [];

      // ✅ Apply filters first
      let filteredData = allData.filter((item: any) => {
        const rn = this.filter.rightName.trim().toLowerCase();
        const rl = this.filter.rightLabel.trim().toLowerCase();
        const iu = this.filter.iconUrl.trim().toLowerCase();
        const rt = this.filter.route.trim().toLowerCase();

        return (
          (!rn || item.rightName?.toLowerCase().includes(rn)) &&
          (!rl || item.rightLabel?.toLowerCase().includes(rl)) &&
          (!iu || item.iconUrl?.toLowerCase().includes(iu)) &&
          (!rt || item.route?.toLowerCase().includes(rt))
        );
      });

      // ✅ Save total count for paginator
      this.totalRecords = filteredData.length;

      // ✅ Apply pagination manually
      const startIndex = this.page * this.pageSize;
      const endIndex = startIndex + this.pageSize;
      this.list = filteredData.slice(startIndex, endIndex);

      this.isLoading = false;
    },
    error: () => {
      this.isLoading = false;
    }
  });
}




  add() {
    const dialogRef = this.dialog.originalOpen(AddRightComponent, {
      width: '800px',
      data: {},
    });

    dialogRef.afterClosed().subscribe(() => this.loadRightList());
  }

  edit(value: any) {
    const dialogRef = this.dialog.originalOpen(AddRightComponent, {
      width: '800px',
      data: value,
    });

    dialogRef.afterClosed().subscribe(() => this.loadRightList());
  }

  delete(value: any) {
    this.userService.deleteRight(value).subscribe(() => {
      this.toastService.success('Deleted successfully');
      this.loadRightList();
    });
  }

  filters() {
    this.showFields = !this.showFields;
  }

  filterSearch() {
  this.page = 0;
  this.loadRightList();
}

clearFilter() {
  this.filter = {
    rightName: '',
    rightLabel: '',
    iconUrl: '',
    route: ''
  };
  this.page = 0;
  this.loadRightList();
}


 

  changePage(e: any) {
    this.page = e.pageIndex;
    this.pageSize = e.pageSize;
    this.loadRightList();
  }

  changeSort(e: any) {
    this.sortField = e.active;
    this.sortOrder = e.direction || 'asc';
    this.loadRightList();
  }

  changeSelect(e: any) {
    console.log('Selected rows:', e);
  }

    changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadRightList();
  }

onPageChange(event: any) {
  this.page = event.pageIndex;
  this.pageSize = event.pageSize;
  this.loadRightList();
}

}
