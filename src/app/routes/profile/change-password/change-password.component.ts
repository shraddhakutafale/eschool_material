import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatOptionModule, MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { AuthService } from '@core';
import { MtxDialogModule } from '@ng-matero/extensions/dialog';
import { BusinessService } from 'app/routes/business/business.service';
import { UserService } from 'app/routes/user/user.service';
import { TranslateModule } from '@ngx-translate/core';
import { QuillModule, QuillEditorComponent } from 'ngx-quill';
import { ToastrService } from 'ngx-toastr';
import { debounceTime, tap } from 'rxjs';

@Component({
  selector: 'app-change-password',
  imports: [MatCardModule, MatTabsModule,
    CommonModule,
        MatDialogModule,
        MatButtonModule,
        MatFormFieldModule,
        MatSelectModule,
        MatCardModule,
        MatOptionModule,
        MatIconModule,
        MatInputModule,
        MatDatepickerModule,
        MatNativeDateModule,
        ReactiveFormsModule,
        MatTooltipModule,
        MatCardModule,
        MtxDialogModule,
        MatTabsModule,
        MatAutocompleteModule,
        TranslateModule
  ],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.scss'
})
export class ChangePasswordComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastrService);
  private readonly businessService = inject(BusinessService); // Assuming you have a service for business categories
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly cdr = inject(ChangeDetectorRef);
  businessCategories: any[] = [];
  businessSubCategories: any[] = [];
  user!: any;
 

    constructor() {}

  ngOnInit(): void {
    // Any initialization logic can go here
     this.auth
      .user()
      .pipe(
        tap(user => (this.user = user)),
        debounceTime(10)
      )
      .subscribe(() => this.cdr.detectChanges());
  }

   isSubmitting = false;

  registerForm = this.fb.group(
    {
      changePassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmChangePassword: ['', Validators.required],
    },
    {
      validators: this.matchValidator('changePassword', 'confirmChangePassword'),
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

  
onSubmit(): void {
  if (this.registerForm.invalid) {
    this.toastService.error('Please fill all required fields correctly.');
    return;
  }

  const payload = {
    userId: this.user.userId, // Replace with actual logic to fetch userId
    ...this.registerForm.value
  };

  this.userService.changePassword(payload).subscribe({
    next: (res) => {
      if (res.status) {
        this.toastService.success('Password updated successfully');
        this.registerForm.reset();
        setTimeout(() => this.router.navigate(['auth/login']), 2000);
      } else {
        this.toastService.error('Password update failed');
      }
    },
    error: (err) => {
      console.log(err);
      this.toastService.error('Something went wrong');
    }
  });
}

}





