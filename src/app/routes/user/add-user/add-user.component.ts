import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { UserService } from '../user.service';  // Assuming you have a UserService for API calls

@Component({
  selector: 'app-add-user',
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.scss'],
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
export class AddUserComponent implements OnInit {
  userForm!: FormGroup;
  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastrService);
  private readonly dialogRef = inject(MatDialogRef<AddUserComponent>);
  private readonly data = inject(MAT_DIALOG_DATA);

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    if (this.data) {
      this.userForm = this.fb.group({
        userId: [this.data.userId],
        name: [this.data.name, [Validators.required, Validators.minLength(3)]],
        email: [this.data.email, [Validators.required, Validators.email]],
        mobileNo: [this.data.mobileNo, [Validators.required, Validators.pattern('^[0-9]{10}$')]],
        password: [this.data.password, [Validators.required, Validators.minLength(6)]]
        
      });
    } else {
      this.userForm = this.fb.group({
        userId: [''],
        name: ['', [Validators.required, Validators.minLength(3)]],
        email: ['', [Validators.required, Validators.email]],
        mobileNo: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
        password: ['', [Validators.required, Validators.minLength(6)]]
      });
    }
  }

  get name() {
    return this.userForm.get('name');
  }

  get email() {
    return this.userForm.get('email');
  }

  get mobileNo() {
    return this.userForm.get('mobileNo');
  }

  get password() {
    return this.userForm.get('password');
  }

  onSubmit(): void {
    if (this.userForm.valid) {
      if (!this.data || !this.data.userId) {
        this.userService.addUser(this.userForm.value).subscribe(res => {
          if (res.status) {
            this.toastService.success('User added successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('User not added');
          }
        });
      } else {
        this.userService.updateUser(this.userForm.value).subscribe(res => {
          if (res.status) {
            this.toastService.success('User updated successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('User not updated');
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
