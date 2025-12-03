import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../user.service';
import { MatCheckbox, MatCheckboxModule } from "@angular/material/checkbox";
import { ToastrService } from 'ngx-toastr';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatPaginator } from '@angular/material/paginator';
import { PageHeaderComponent } from '@shared';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { MtxGridModule } from '@ng-matero/extensions/grid';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-permission-table',
  imports: [ FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatRadioModule,
    MatIconModule,
    MtxGridModule,
    CommonModule,

     ],
  templateUrl: './permission-table.component.html',
  styleUrl: './permission-table.component.scss'
})
export class PermissionTableComponent {
 selectedRole: any = null;
  selectedCategoryId: any = null;
  rightsForTable: any[] = [];
  permissions: any[] = [];
  showPermissionTable = false;
   allSelected = false;
    isLoading = false;

  private readonly toastService = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly userService = inject(UserService);

  constructor(
    
  ) {}

  ngOnInit() {
    const roleId = this.route.snapshot.paramMap.get('roleId');
    const categoryId = this.route.snapshot.paramMap.get('categoryId');

    if (roleId && categoryId) {
      this.selectedRole = { roleId };
      this.selectedCategoryId = categoryId;
      this.loadPermissionTable(categoryId, { roleId });
    }
  }

  loadPermissionTable(categoryId: any, role: any) {
      this.isLoading = true; 
    this.userService.getAllPermissionByCategory({ categoryId }).subscribe((res) => {
      this.permissions = res.data;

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

        this.showPermissionTable = true;
        this.isLoading = false;
      });
    });
  }

  // ✅ Select All / Unselect All toggle
 toggleSelectAll() {
    this.isLoading = true;
    this.allSelected = !this.allSelected;

    // Simulate a short delay for UX (300ms)
    setTimeout(() => {
      this.rightsForTable.forEach((right) => {
        right.create = this.allSelected;
        right.read = this.allSelected;
        right.update = this.allSelected;
        right.delete = this.allSelected;
      });
      this.isLoading = false;
      this.toastService.success(
        this.allSelected ? 'All permissions selected!' : 'All permissions cleared!'
      );
    }, 300);
  }


  savePermissions() {
    const toUpdate: any[] = [];
    const toInsert: any[] = [];

    this.rightsForTable.forEach((right) => {
      const permissionType = `${right.create ? '1' : '0'}${right.read ? '1' : '0'}${right.update ? '1' : '0'}${right.delete ? '1' : '0'}`;

      const payloadItem = {
        permissionId: right.permissionId,
        roleId: this.selectedRole.roleId,
        rightId: right.rightId,
        categoryId: this.selectedCategoryId,
        permissionType,
      };

      if (right.permissionId) toUpdate.push(payloadItem);
      else if (permissionType !== '0000') toInsert.push(payloadItem);
    });

    const finalPayload = [...toUpdate, ...toInsert];

    if (finalPayload.length === 0) {
      this.toastService.info('No changes to save.');
      return;
    }

    this.userService.updatePermissions(finalPayload).subscribe({
      next: () => {
        this.toastService.success('Permissions updated successfully!');
      },
      error: (err) => {
        console.error('updatePermissions failed', err);
        this.toastService.error('Failed to update permissions.');
      },
    });
  }

   goBack() {
    this.router.navigate(['/user/permission']); 
  }
}

