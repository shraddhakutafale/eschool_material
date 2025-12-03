import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { ToastrService } from 'ngx-toastr';
import { WebsiteService } from 'app/routes/website/website.service';
import { AuthService } from '@core'; // ⬅️ Add this if not imported yet
import { StaffService } from '../staff.service';

@Component({
  selector: 'app-menu-type',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatSnackBarModule
  ],
  templateUrl: './menu-type.component.html',
  styleUrls: ['./menu-type.component.scss']
})
export class MenuTypeComponent implements OnInit {
  menuForm!: FormGroup;
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastrService);
  private readonly authService = inject(AuthService);
  private readonly staffService = inject(StaffService);
  private readonly dialogRef = inject(MatDialogRef<MenuTypeComponent>);

  ngOnInit(): void {
    this.menuForm = this.fb.group({
      title: ['', Validators.required],
      businessId: [0]
    });

    // 🔐 Set businessId from user info
    this.authService.user().subscribe((user) => {
      this.menuForm.get('businessId')?.setValue(user?.businessId || 0);
    });
  }

  onSubmit() {
    if (this.menuForm.invalid) return;

    const formData = this.menuForm.value;

    this.staffService.addType(formData).subscribe({
      next: (res) => {
        if (res.status) {
          this.toast.success('Type added successfully');
          this.dialogRef.close(res.data); // ✅ Send full type object back
        } else {
          this.toast.error('Type creation failed');
        }
      },
      error: () => {
        this.toast.error('Something went wrong');
      }
    });
  }
}
