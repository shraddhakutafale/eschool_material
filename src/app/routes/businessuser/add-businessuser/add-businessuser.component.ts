import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { UserService } from 'app/routes/user/user.service';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '@core';

@Component({
  selector: 'app-add-businessuser',
  templateUrl: './add-businessuser.component.html',
  styleUrls: ['./add-businessuser.component.scss'],
  standalone: true,
  imports: [
    MatDialogModule,
    MatButtonModule,
     MatIconModule ,
    MatFormFieldModule,
    MatInputModule,
    CommonModule,
    ReactiveFormsModule,

  ]
})
export class AddBusinessuserComponent implements OnInit {
  userForm!: FormGroup;
  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastrService);
  private readonly dialogRef = inject(MatDialogRef<AddBusinessuserComponent>);
  private readonly authService = inject(AuthService);
  private readonly data = inject(MAT_DIALOG_DATA);
  businessId: number = 0;

  hidePassword = true;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.authService.user().subscribe(user => {
      if(user) {
        this.businessId = user.businessId || 0;
        if (this.data) {
          this.userForm = this.fb.group({
            userId: [this.data.userId],
            name: [this.data.name, [Validators.required, Validators.minLength(3)]],
            email: [this.data.email, [Validators.required, Validators.email]],
            mobileNo: [this.data.mobileNo, [Validators.required, Validators.pattern('^[0-9]{10}$')]],
            password: [this.data.password, [Validators.required, Validators.minLength(6)]],
            businessId: [user.businessId || 0]

          });
        } else {
          this.userForm = this.fb.group({
            userId: [''],
            name: ['', [Validators.required, Validators.minLength(3)]],
            email: ['', [Validators.required, Validators.email]],
            mobileNo: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
            password: ['', [Validators.required, Validators.minLength(6)]],
            businessId: [this.businessId]
          });
        }
      }
    });
  }


togglePasswordVisibility() {
  this.hidePassword = !this.hidePassword;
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
  if (this.userForm.invalid) {
    this.toastService.error('Please fill all required fields correctly.');
    return;
  }

  const formData = { ...this.userForm.value };
  delete formData.confirmPassword;

  this.userService.businessUserRegister(formData).subscribe({
    next: (res) => {
      if (res.status) {
        this.toastService.success('User registered successfully');
        this.dialogRef.close(true);
      } else {
        this.toastService.error(res.messages?.error || 'Registration failed');
      }
    },
    error: () => this.toastService.error('Server error')
  });
}


  onClose(): void {
    this.dialogRef.close();
  }
}
