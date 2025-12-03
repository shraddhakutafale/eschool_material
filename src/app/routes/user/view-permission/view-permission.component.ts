import { Component, EventEmitter, inject, Inject, Input, OnInit, Optional, Output } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { CommonModule } from '@angular/common';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../user.service';
import { ca } from 'date-fns/locale';

@Component({
  selector: 'app-view-permission',
  templateUrl: './view-permission.component.html',
  styleUrls: ['./view-permission.component.scss'],
  standalone: true,
  imports: [MatCheckboxModule, MatDialogModule,
    MatButtonModule, CommonModule,
    MatSelectModule, MatOptionModule,
    FormsModule
  ],
})
export class ViewPermissionComponent implements OnInit {
  // @Input() data: any; // ✅ so we can pass role + rights inline
  @Output() close = new EventEmitter<void>(); 

  // private readonly dialogRef= inject(MatDialogRef<ViewPermissionComponent>);
  // public data = inject(MAT_DIALOG_DATA);
  private readonly userService = inject(UserService);

  constructor(
    @Optional() private readonly dialogRef?: MatDialogRef<ViewPermissionComponent>,
    @Optional() @Inject(MAT_DIALOG_DATA) public data?: any
  ) {}


  permissions: any[] = [];
  rights: any[] = [];
  role: any= {};
  businessCategory : any;
  businessCategories : any[] = [];



  ngOnInit(): void {
    this.rights = this.data.rights;
    this.role = this.data.role;
    this.loadBusinessCategory();
  }

  loadBusinessCategory() {
    this.userService.getAllBusinessCategory({}).subscribe(res => {
      this.businessCategories = res.data;
      console.log(this.businessCategories);
    });
  }

  onBusinessCategoryChange(event: any): void {
    this.userService.getAllPermissionByCategory({ categoryId: this.businessCategory }).subscribe(res => {
      this.permissions = res.data;
      this.rights.forEach((right) => {
        const permission = this.permissions.find((p) => p.rightId === right.rightId);
        if (permission) {
          right.permissionId = permission['permissionId'];
          right.roleId = this.role.roleId;
          right.create = permission['permissionType'].split('')[0] === '1' ? true : false;
          right.read = permission['permissionType'].split('')[1] === '1' ? true : false;
          right.update = permission['permissionType'].split('')[2] === '1' ? true : false;
          right.delete = permission['permissionType'].split('')[3] === '1' ? true : false;
        }else{
          right.create = false;
          right.read = false;
          right.update = false;
          right.delete = false;
        }
      });
    });
  }

  /**
   * Toggle all checkboxes in a column based on the header checkbox selection
   * @param event Checkbox event
   * @param type Column name ('create', 'read', 'update', 'delete')
   */
  toggleAll(event: MatCheckboxChange, type: string): void {
    const isChecked = event.checked;
    this.rights.forEach((right) => {
      right[type] = isChecked;
    });
  }

  /**
   * Toggle individual row checkbox value
   * @param index Row index
   * @param type Column name ('create', 'read', 'update', 'delete')
   * @param event Checkbox event
   */
  toggleSingle(index: number, type: string, event: MatCheckboxChange): void {
    this.rights[index][type] = event.checked;
  }

  onSubmit(): void {
  const finalPermissions: any[] = [];
  this.rights.forEach((right) => {
    const permission = {
      permissionId: right.permissionId,
      roleId: this.role.roleId,
      rightId: right.rightId,
      categoryId: this.businessCategory,
      permissionType: `${right.create ? '1' : '0'}${right.read ? '1' : '0'}${right.update ? '1' : '0'}${right.delete ? '1' : '0'}`,
    };
    if (permission.permissionType !== '0000') {
      finalPermissions.push(permission);
    }
  });

  console.log(finalPermissions);
  this.userService.updatePermissions(finalPermissions).subscribe(() => {
    this.dialogRef?.close(this.businessCategory); // ✅ Return category ID
  });
}

onClose(): void {
  this.dialogRef?.close(); // ✅ Close without selection
}


  // onClose(): void {
  //   this.dialogRef.close();
  // }
}
