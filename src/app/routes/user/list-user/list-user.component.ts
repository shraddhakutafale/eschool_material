import { Component, inject, OnInit, ViewChild } from '@angular/core';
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
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '@shared';
import { UserService } from '../user.service';
import { ToastrService } from 'ngx-toastr';
import { AddUserComponent } from '../add-user/add-user.component';
import { MtxGrid } from '@ng-matero/extensions/grid';
import { AssignBusinessComponent } from '../assign-business/assign-business.component';
import { MatPaginator } from "@angular/material/paginator";
import { MatCard, MatCardContent } from "@angular/material/card";
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-list-user',
  imports: [
    MatDialogModule,
    PageHeaderComponent,
    FormsModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatOptionModule,
    MtxGridModule,
    MatPaginator,
    MatCard,
    MatCardContent,
    CommonModule
],
  templateUrl: './list-user.component.html',
  styleUrl: './list-user.component.scss'
})
export class ListUserComponent implements OnInit {
  // @ViewChild('grid') grid!: MtxGrid;

  //   private readonly translate = inject(TranslateService);
  //     private readonly dialog = inject(MtxDialog);
  //     private readonly userService = inject(UserService);
  //     private readonly toastservices = inject(ToastrService);
  //     columns: MtxGridColumn[] = [
  //       {
  //         header: this.translate.stream('Name'),
  //         field: 'name',
  //         minWidth: 100,
  //       },
  //       {
  //         header: this.translate.stream('Mobile Number'),
  //         field: 'mobileNo',
  //         minWidth: 100,
  //       },
  //       {
  //         header: this.translate.stream('Email'),
  //         field: 'email',
  //         minWidth: 100,
  //       },
  //       {
  //         header: this.translate.stream('Password'),
  //         field: 'password',
  //         hide: true, // Hiding the password field for security
  //         minWidth: 120,
  //       },

  //       {
  //         header: this.translate.stream('Operation'),
  //         field: 'operation',
  //         minWidth: 200,
  //         width: '200px',
  //         pinned: 'right',
  //         type: 'button',
  //         buttons: [
  //           {
  //             type: 'icon',
  //             icon: 'edit',
  //             tooltip: this.translate.stream('edit'),
  //             click: record => this.edit(record),
  //           },
  //           {
  //             type: 'icon',
  //             color: 'warn',
  //             icon: 'delete',
  //             tooltip: this.translate.stream('delete'),
  //             pop: {
  //               title: this.translate.stream('confirm_delete'),
  //               closeText: this.translate.stream('close'),
  //               okText: this.translate.stream('ok'),
  //             },
  //             click: record => this.delete(record),
  //           },
  //         ],
  //       },
  //     ];

  //     list: any[] = [];
  //     isLoading = true;

  //     multiSelectable = true;
  //     rowSelectable = true;
  //     hideRowSelectionCheckbox = false;
  //     showToolbar = true;
  //     columnHideable = true;
  //     columnSortable = true;
  //     columnPinnable = true;
  //     rowHover = false;
  //     rowStriped = false;
  //     showPaginator = true;
  //     expandable = false;
  //     columnResizable = false;

  //     ngOnInit() {
  //       this.loadUserList();
  //       this.isLoading = false;

  //     }

  //     loadUserList() {
  //       this.userService.getAllUser().subscribe((res: any) => {
  //         this.list = res.data;
  //       });
  //     }

  //     assignBusiness() {
  //       const selectedUsers = this.grid.rowSelection.selected;
  //       if (selectedUsers.length === 0) {
  //         this.toastservices.error('Please select at least one user');
  //         return;
  //       }else{
  //         const dialogRef = this.dialog.originalOpen(AssignBusinessComponent, {
  //           width: '800px',
  //           data: selectedUsers,
  //         });

  //         dialogRef.afterClosed().subscribe((updatedUser) => {
  //           this.loadUserList();
  //         }
  //         );
  //       }
  //     }

  //     add() {
  //       const dialogRef = this.dialog.originalOpen(AddUserComponent, {
  //         width: '800px',
  //         data: {},
  //       });

  //       dialogRef.afterClosed().subscribe((updatedUser) => {
  //         this.loadUserList();
  //       });
  //     }

  //     edit(value: any) {
  //       const dialogRef = this.dialog.originalOpen(AddUserComponent, {
  //         width: '800px',
  //         data: value,
  //       });

  //       dialogRef.afterClosed().subscribe((updatedUser) => {
  //         this.loadUserList();
  //       });
  //     }




  //     delete(value: any) {
  //       this.userService.deleteUser(value).subscribe(() => {
  //         this.loadUserList();
  //       });
  //     }


  //     changeSelect(e: any) {
  //       console.log(e);
  //     }

  //     changeSort(e: any) {
  //       console.log(e);
  //     }

  //     enableRowExpandable() {
  //       this.columns[0].showExpand = this.expandable;
  //     }

 @ViewChild('grid') grid!: MtxGrid;

    private readonly translate = inject(TranslateService);
      private readonly dialog = inject(MtxDialog);
      private readonly userService = inject(UserService);
      private readonly toastservices = inject(ToastrService);

      columns: MtxGridColumn[] = [
  {
    header: this.translate.stream('Name'),
    field: 'name',
    sortable: true,
    minWidth: 100,
    width: '150px',
  },
  {
    header: this.translate.stream('Mobile Number'),
    field: 'mobileNo',
    sortable: true,
    minWidth: 120,
    width: '150px',
  },
  {
    header: this.translate.stream('Email'),
    field: 'email',
    sortable: true,
    minWidth: 150,
    width: '200px',
  },
  {
    header: this.translate.stream('Password'),
    field: 'password',
    hide: true, // Hidden for security reasons
    minWidth: 120,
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
  showFields = false;
  sortField = 'userId';
  sortOrder = 'desc';
  totalRecords = 0;
  pageSize = 10;
  page = 0;
     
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
      totalCount = 0;
  searchTerm = '';


       filter: any = {
  name: '',
  mobileNo: '',
  email: '',
  password: '',
 
  createdDate: '',
 
};

      ngOnInit() {
        this.loadUserList();
        this.isLoading = false;

      }

     loadUserList() {
  this.userService.getAllUser().subscribe((res: any) => {
    if (res && res.data) {
      let data = res.data;

      // Apply frontend filtering
      data = data.filter((user: any) => {
        const matchName =
          !this.filter.name ||
          user.name?.toLowerCase().includes(this.filter.name.toLowerCase());
        const matchMobile =
          !this.filter.mobileNo ||
          user.mobileNo?.toLowerCase().includes(this.filter.mobileNo.toLowerCase());
        const matchEmail =
          !this.filter.email ||
          user.email?.toLowerCase().includes(this.filter.email.toLowerCase());
        const matchPassword =
          !this.filter.password ||
          user.password?.toLowerCase().includes(this.filter.password.toLowerCase());

        return matchName && matchMobile && matchEmail && matchPassword;
      });

      this.list = data;
      this.totalRecords = data.length;
    }
  });
}

clearFilter() {
  this.filter = {
    name: '',
    mobileNo: '',
    email: '',
    password: '',
  };
  this.loadUserList();
}

filterSearch() {
  this.loadUserList(); // just reload with filter applied
}


      assignBusiness() {
        const selectedUsers = this.grid.rowSelection.selected;
        if (selectedUsers.length === 0) {
          this.toastservices.error('Please select at least one user');
          return;
        }else{
          const dialogRef = this.dialog.originalOpen(AssignBusinessComponent, {
            width: '800px',
            data: selectedUsers,
          });

          dialogRef.afterClosed().subscribe((updatedUser) => {
            this.loadUserList();
          }
          );
        }
      }

        filters() {
    this.showFields = !this.showFields; // Toggle the visibility of fields when the button is clicked
  }

      add() {
        const dialogRef = this.dialog.originalOpen(AddUserComponent, {
          width: '800px',
          data: {},
        });

        dialogRef.afterClosed().subscribe((updatedUser) => {
          this.loadUserList();
        });
      }

      edit(value: any) {
        const dialogRef = this.dialog.originalOpen(AddUserComponent, {
          width: '800px',
          data: value,
        });

        dialogRef.afterClosed().subscribe((updatedUser) => {
          this.loadUserList();
        });
      }




      delete(value: any) {
        this.userService.deleteUser(value).subscribe(() => {
          this.loadUserList();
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






  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadUserList();
  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadUserList();
  }

  onPageChange(event: any) {
    this.page = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadUserList();
  }

}
