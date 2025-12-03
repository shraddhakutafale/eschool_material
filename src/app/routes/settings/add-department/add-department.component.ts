import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '@core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ToastrService } from 'ngx-toastr';
import { SettingsService } from '../settings.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-department',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatButtonModule, MatSnackBarModule],
  templateUrl: './add-department.component.html',
  styleUrl: './add-department.component.scss'
})
export class AddDepartmentComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private settingsService = inject(SettingsService);
    private readonly toastService = inject(ToastrService);
  
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<AddDepartmentComponent>);
        private readonly router = inject(Router);
  

  departmentForm!: FormGroup;
  businessId = 0;

  parentMenus = [
    { id: 0, name: 'Main Menu' },
    { id: 1, name: 'Home' }
  ];
ngOnInit(): void {
  this.departmentForm = this.fb.group({
   title: [''],
    description: [''],
    
  });

  this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;
    this.departmentForm.patchValue({ businessId: this.businessId });

    // Load menus only after businessId is available
  });


}




onSubmit(): void {
  this.departmentForm.markAllAsTouched();

  console.log('Department Form:', this.departmentForm.value);

  if (this.departmentForm.valid) {
    const departmentPayload = {
      ...this.departmentForm.value,
      businessId: parseInt(this.businessId as any, 10) || 0,
    };

    this.settingsService.addDepartment(departmentPayload).subscribe(res => {
      if (res.status) {
        this.toastService.success('Department added successfully');
        this.departmentForm.reset();
        this.dialogRef.close(); // ✅ Close the popup dialog

        // Optionally, redirect or reload list
        this.router.navigate(['/settings/department']);
      } else {
        this.toastService.error('Failed to add department');
      }
    });
  } else {
    console.log('Department Form is invalid');
  }
}


}
