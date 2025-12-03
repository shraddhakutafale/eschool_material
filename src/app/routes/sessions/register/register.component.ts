import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatOptionModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelect, MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { MtxButtonModule } from '@ng-matero/extensions/button';
import { TranslateModule } from '@ngx-translate/core';
import { BusinessService } from 'app/routes/business/business.service';
import { UserService } from 'app/routes/user/user.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
  imports: [
    RouterLink,
    FormsModule,
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MtxButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    TranslateModule,
  ],
})
export class RegisterComponent implements OnInit{
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastrService);
  private readonly businessService = inject(BusinessService); // Assuming you have a service for business categories
  private readonly router = inject(Router);

  businessCategories: any[] = [];
  businessSubCategories: any[] = [];

  constructor() {}

  ngOnInit(): void {
    // Any initialization logic can go here
    this.loadBusinessCategories();
  }

  isSubmitting = false;

  registerForm = this.fb.nonNullable.group(
    {
      name: ['', [Validators.required]],
      businessName: ['', [Validators.required]],
      businessCategoryId: ['', [Validators.required]],
      businessSubCategoryId: [''],
      email: ['', [Validators.required, Validators.email]],
      mobile: ['', [Validators.required]],
      password: ['', [Validators.required]],
      confirmPassword: ['', [Validators.required]],
    },
    {
      validators: [this.matchValidator('password', 'confirmPassword')],
    }
  );

  matchValidator(source: string, target: string) {
    return (control: AbstractControl) => {
      const sourceControl = control.get(source)!;
      const targetControl = control.get(target)!;
      if (targetControl.errors && !targetControl.errors.mismatch) {
        return null;
      }
      if (sourceControl.value !== targetControl.value) {
        targetControl.setErrors({ mismatch: true });
        return { mismatch: true };
      } else {
        targetControl.setErrors(null);
        return null;
      }
    };
  }

  loadBusinessCategories() {
    this.businessService.getAllBusinessCategory().subscribe((res: any) => {
      if (res.status) {
        this.businessCategories = res.data;
      } else {
        console.error('Failed to load business categories');
        this.toastService.error('Failed to load business categories');
      }
    })
  }

  loadBusinessSubCategories(event: any) {
    this.businessService.getAllBusinessSubCategory(event.value).subscribe((res: any) => {
      if (res.status) {
        this.businessSubCategories = res.data;
      } else {
        console.error('Failed to load business categories');
        this.toastService.error('Failed to load business categories');
      }
    })
  }

  onSubmit(): void {
    try {
      this.userService.register(this.registerForm.value).subscribe(res => {
        if (res.status) {
          console.log('User registered successfully');
          this.toastService.success('User registered successfully');
          this.registerForm.reset();
         // setTimeout(() => {
            this.router.navigate(['auth/login']);
         // },2000)
        }else{
          this.toastService.error(res.message || 'Registration failed');
          console.log('User not registered');
        }
      })
    } catch (error) {
      console.log(error);
      this.toastService.error('User not registered');
    }
  }
}
