import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { UserService } from '../user.service';

@Component({
  selector: 'app-add-tenant',
  templateUrl: './add-tenant.component.html',
  styleUrls: ['./add-tenant.component.scss'],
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
export class AddTenantComponent implements OnInit {
  tenantForm!: FormGroup;
  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastrService);
  private readonly dialogRef = inject(MatDialogRef<AddTenantComponent>);
  private readonly data = inject(MAT_DIALOG_DATA);

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    if (this.data) {
      this.tenantForm = this.fb.group({
        tenantId: [this.data.tenantId],
        tenantName: [this.data.tenantName, [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
        databaseName: [this.data.databaseName, [Validators.required]],
        username: [this.data.username, [Validators.required]],
        password: [this.data.password],
        hostUrl: [this.data.hostUrl, [Validators.required]],
      });
    } else {
      this.tenantForm = this.fb.group({
        tenantId: [''],
        tenantName: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
        databaseName: ['', [Validators.required]],
        username: ['', [Validators.required]],
        password: [''],
        hostUrl: ['', [Validators.required]]
      });
    }
  }

  get tenantName() { return this.tenantForm.get('tenantName'); }
  get databaseName() { return this.tenantForm.get('databaseName'); }
  get username() { return this.tenantForm.get('username'); }
  get password() { return this.tenantForm.get('password'); }
  get hostUrl() { return this.tenantForm.get('hostUrl'); }

  onSubmit(): void {
    if (this.tenantForm.valid) {
      if (!this.data || !this.data.tenantId) {
        this.userService.addTenant(this.tenantForm.value).subscribe(res => {
          if (res.status) {
            this.toastService.success('Tenant added successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error(res.message);
          }
        });
      } else {
        this.userService.updateTenant(this.tenantForm.value).subscribe(res => {
          if (res.status) {
            this.toastService.success('Tenant updated successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error(res.message);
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
