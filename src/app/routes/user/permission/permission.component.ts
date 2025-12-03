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
import { sign } from 'crypto';
import { MatPaginator } from "@angular/material/paginator";
import { MatCardContent, MatCard } from "@angular/material/card";
import { ViewPermissionComponent } from '../view-permission/view-permission.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-permission',
  standalone: true,
  imports: [
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatRadioModule,
    MatIconModule,
    MtxGridModule,
    PageHeaderComponent,
    CommonModule,
    MatPaginator,
    MatCardContent,
    MatCard
  
    // ViewPermissionComponent
],
  templateUrl: './permission.component.html',
  styleUrl: './permission.component.scss',
})
export class PermissionComponent implements OnInit {
  // private readonly translate = inject(TranslateService);
  // private readonly dialog = inject(MtxDialog);
  // private readonly toastService = inject(ToastrService);

  // private readonly userService = inject(UserService); // Inject StaffService

  // columns: MtxGridColumn[] = [
  //   {
  //     header: this.translate.stream('RoleName'),
  //     field: 'roleName',
  //     sortable: true,
  //     minWidth: 100,
  //     width: '200px',
  //   },
  //   {
  //     header: this.translate.stream('Permission'),
  //     field: 'permission',
  //     sortable: true,
  //     minWidth: 100,
  //     width: '250px',
  //     type: 'button',
  //     buttons: [
  //       {
  //         type: 'icon',
  //         icon: 'visibility', // Eye icon for "View"
  //         tooltip: this.translate.stream('view'),
  //         click: record => this.viewPermission(record),
  //       }
  //     ]
  //   },

  //   {
  //     header: this.translate.stream('Note'),
  //     field: 'note',
  //     sortable: true,
  //     minWidth: 150,
  //     width: '100px',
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
  // showPaginator = true;
  // expandable = false;
  // columnResizable = false;

  // ngOnInit() {
  //   this.loadRoleList();


  //   this.isLoading = false;
  // }

  // loadRoleList() {
  //   this.userService.getAllRole().subscribe(res => {
  //     this.list = res.data;
  //   });
  // }

  // viewPermission(value: any) {
  //   this.userService.getAllRights().subscribe((res) => {
  //     const dialogRef = this.dialog.originalOpen(ViewPermissionComponent, {
  //       size: 'lg',
  //       data: { rights: res.data, role: value}, // Pass right list to the dialog
  //     });

  //     dialogRef.afterClosed().subscribe(() => {
  //       this.loadRoleList();
  //     });
  //   });
  // }

  // add() {
  //   const dialogRef = this.dialog.originalOpen(AddRoleComponent, {
  //     width: '1200px',
  //     data: {},
  //   });

  //   dialogRef.afterClosed().subscribe(() => {
  //     this.loadRoleList();
  //   });
  // }
  // edit(value: any) {
  //   const dialogRef = this.dialog.originalOpen(AddRoleComponent, {
  //     width: '800px',
  //     data: value,
  //   });

  //   dialogRef.afterClosed().subscribe(() => {
  //     this.loadRoleList();
  //   });
  // }

  // delete(value: any) {
  //   this.userService.delete(value).subscribe(() => {
  //     this.loadRoleList();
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

  private readonly userService = inject(UserService); // Inject StaffService
  private readonly router = inject(Router);

  columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('RoleName'),
      field: 'roleName',
      sortable: true,
      minWidth: 100,
      width: '200px',
    },
    {
      header: this.translate.stream('Permission'),
      field: 'permission',
      sortable: true,
      minWidth: 100,
      width: '250px',
      type: 'button',
      buttons: [
        {
          type: 'icon',
          icon: 'visibility', // Eye icon for "View"
          tooltip: this.translate.stream('view'),
          click: record => this.viewPermission(record),
        }
      ]
    },

    {
      header: this.translate.stream('Note'),
      field: 'note',
      sortable: true,
      minWidth: 150,
      width: '100px',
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

  list: any[] = [];
  isLoading = true;
    showFields = false;
  sortField = 'permissionId';
  sortOrder = 'desc';
  totalRecords = 0;
  pageSize = 10;
  page = 0;
  totalCount = 0;
  permissions: any[] = [];
rightsForTable: any[] = [];
selectedRole: any = null;
selectedCategoryId: any = null;
showPermissionTable = false;
     
      
  searchTerm = '';
  selectedRoleForView: any = null;
viewRights: any[] = [];
showViewPermissionInline = false;



       filter: any = {
  roleName: '',
  permission: '',
  Note: '',
 
  createdDate: '',
 
};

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
  clearFilter() {
  this.filter = {
    roleName: '',
    permission: '',
    note: '',
  };
  this.loadRoleList();
}


  ngOnInit() {
    this.loadRoleList();


    this.isLoading = false;
  }

 loadRoleList() {
  this.isLoading = true;
  this.userService.getAllRole().subscribe({
    next: (res) => {
      let data = res.data || [];

      // Apply client-side filtering
      if (this.filter.roleName) {
        data = data.filter(item =>
          item.roleName?.toLowerCase().includes(this.filter.roleName.toLowerCase())
        );
      }

      if (this.filter.permission) {
        data = data.filter(item =>
          item.permission?.toLowerCase().includes(this.filter.permission.toLowerCase())
        );
      }

      if (this.filter.note) {
        data = data.filter(item =>
          item.note?.toLowerCase().includes(this.filter.note.toLowerCase())
        );
      }

      this.list = data;
      this.totalRecords = data.length;
      this.isLoading = false;
    },
    error: () => {
      this.isLoading = false;
    },
  });
}



filterSearch() {
  this.loadRoleList(); // will apply filters automatically
}


  // viewPermission(value: any) {
  //   this.userService.getAllRights().subscribe((res) => {
  //     const dialogRef = this.dialog.originalOpen(ViewPermissionComponent, {
  //       size: 'lg',
  //       data: { rights: res.data, role: value}, // Pass right list to the dialog
  //     });

  //     dialogRef.afterClosed().subscribe(() => {
  //       this.loadRoleList();
  //     });
  //   });
  // }

viewPermission(value: any) {
  this.isLoading = true; // ✅ Start loader while fetching rights

  this.userService.getAllRights().subscribe({
    next: (res) => {
      this.isLoading = false; // Stop loader before opening dialog

      const dialogRef = this.dialog.originalOpen(ViewPermissionComponent, {
        width: '600px',
        data: { rights: res.data, role: value },
      });

      dialogRef.afterClosed().subscribe((selectedCategoryId) => {
        if (selectedCategoryId) {
          // ✅ Show loader again while navigating
          this.isLoading = true;

          // Optional: show a small delay to ensure loader is visible
          setTimeout(() => {
            this.router.navigate([
              '/user/permission-table',
              value.roleId,
              selectedCategoryId,
            ]).then(() => {
              this.isLoading = false; // ✅ Stop loader once navigation is complete
            });
          }, 300);
        }
      });
    },
    error: (err) => {
      this.isLoading = false;
      console.error('Failed to load rights', err);
      this.toastService.error('Failed to load rights.');
    },
  });
}

loadPermissionTable(categoryId: any, role: any) {
  this.selectedRole = role;
  this.selectedCategoryId = categoryId;

  // ✅ Get all permissions for selected category
  this.userService.getAllPermissionByCategory({ categoryId }).subscribe((res) => {
    this.permissions = res.data;

    // ✅ Get all rights for table display
    this.userService.getAllRights().subscribe((rightsRes) => {
      this.rightsForTable = rightsRes.data;

      this.rightsForTable.forEach((right) => {
        const permission = this.permissions.find((p) => p.rightId === right.rightId);
        if (permission) {
          right.permissionId = permission['permissionId'];
          right.roleId = role.roleId;
          right.create = permission['permissionType'].split('')[0] === '1';
          right.read = permission['permissionType'].split('')[1] === '1';
          right.update = permission['permissionType'].split('')[2] === '1';
          right.delete = permission['permissionType'].split('')[3] === '1';
        } else {
          right.create = false;
          right.read = false;
          right.update = false;
          right.delete = false;
        }
      });

      this.showPermissionTable = true; // ✅ show table below
    });
  });
}

savePermissions() {
  const toUpdate: any[] = [];
  const toInsert: any[] = [];

  this.rightsForTable.forEach(right => {
    const permissionType = `${right.create ? '1' : '0'}${right.read ? '1' : '0'}${right.update ? '1' : '0'}${right.delete ? '1' : '0'}`;

    const payloadItem = {
      permissionId: right.permissionId,      // may be undefined for new ones
      roleId: this.selectedRole.roleId,
      rightId: right.rightId,
      categoryId: this.selectedCategoryId,
      permissionType
    };

    if (right.permissionId) {
      // existing permission -> always send update (even if permissionType === '0000')
      toUpdate.push(payloadItem);
    } else {
      // new permission -> only insert if not all zero
      if (permissionType !== '0000') {
        toInsert.push(payloadItem);
      }
    }
  });

  // Combine update + insert payload (your backend currently handles update/insert in same loop)
  const finalPayload = [...toUpdate, ...toInsert];

  console.log('saving permissions payload', finalPayload);

  if (finalPayload.length === 0) {
    this.toastService.info('No changes to save.');
    return;
  }

  this.userService.updatePermissions(finalPayload).subscribe({
    next: () => {
      this.toastService.success('Permissions updated successfully!');
      this.showPermissionTable = false;
      // optionally reload to be safe:
      this.loadRoleList();
    },
    error: (err) => {
      console.error('updatePermissions failed', err);
      this.toastService.error('Failed to update permissions.');
    }
  });
}




  add() {
    const dialogRef = this.dialog.originalOpen(AddRoleComponent, {
      width: '1200px',
      data: {},
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadRoleList();
    });
  }
  edit(value: any) {
    const dialogRef = this.dialog.originalOpen(AddRoleComponent, {
      width: '800px',
      data: value,
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadRoleList();
    });
  }

  delete(value: any) {
    this.userService.delete(value).subscribe(() => {
      this.loadRoleList();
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

  getAllRole(filters?: any) {
  let params: any = {};

  if (filters) {
    if (filters.roleName) params.roleName = filters.roleName;
    if (filters.permission) params.permission = filters.permission;
    if (filters.note) params.note = filters.note;
  }

}


// filterSearch() {
//   this.loadRoleList(); // just reload with filter applied
// }

        filters() {
    this.showFields = !this.showFields; // Toggle the visibility of fields when the button is clicked
  }

  



  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadRoleList();
  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadRoleList();
  }
  onPageChange(event: any) {
    this.page = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadRoleList();
  }
}
