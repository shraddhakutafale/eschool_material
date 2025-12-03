import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { UserService } from '../user.service';  // Assuming you have a RoleService for API calls

@Component({
  selector: 'app-add-role',
  templateUrl: './add-role.component.html',
  styleUrls: ['./add-role.component.scss'],
  standalone: true,
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    CommonModule,
    ReactiveFormsModule
  ]
})
export class AddRoleComponent implements OnInit {
  roleForm!: FormGroup;
  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastrService);
  private readonly dialogRef = inject(MatDialogRef<AddRoleComponent>);
  private readonly data = inject(MAT_DIALOG_DATA);

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    if (this.data) {
      this.roleForm = this.fb.group({
        roleId: [this.data.roleId],
        roleName: [this.data.roleName, [Validators.required, Validators.minLength(3)]],
        note: [this.data.note, [Validators.required]]
      });
    } else {
      this.roleForm = this.fb.group({
        roleId: [''],
        roleName: ['', [Validators.required, Validators.minLength(3)]],
        note: ['', [Validators.required]]
      });
    }
  }

  get roleName() {
    return this.roleForm.get('roleName');
  }

  get note() {
    return this.roleForm.get('note');
  }

  onSubmit(): void {
    if (this.roleForm.valid) {
      if (!this.data || !this.data.roleId) {
        this.userService.addRole(this.roleForm.value).subscribe(res => {
          if (res.status) {
            this.toastService.success('Role added successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('Role not added');
          }
        });
      } else {
        this.userService.updateRole(this.roleForm.value).subscribe(res => {
          if (res.status) {
            this.toastService.success('Role updated successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('Role not updated');
          }
        });
      }
    } else {
      console.log('Form is invalid');
    }
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
