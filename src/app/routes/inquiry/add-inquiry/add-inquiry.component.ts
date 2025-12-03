import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { AuthService } from '@core';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { InquiryService } from '../inquiry.service';

@Component({
  selector: 'app-add-inquiry',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MtxDialogModule
  ],
  templateUrl: './add-inquiry.component.html',
  styleUrls: ['./add-inquiry.component.scss']
})
export class AddInquiryComponent implements OnInit {

  private fb = inject(FormBuilder);
  private toastr = inject(ToastrService);
  private router = inject(Router);
  private authService = inject(AuthService);
  private inquiryService = inject(InquiryService);
  private dialog = inject(MtxDialog);

  inquiryForm!: FormGroup;
  staffList: any[] = [];
  isLoading = false;
  businessId: number = 0;
  inquiryId: string | null = null;

  ngOnInit(): void {
    // Get logged-in user's businessId
    this.authService.user().subscribe(user => {
      this.businessId = user?.businessId || 0;
    });

    // Check if editing
    const inquiry = history.state.inquiry;
    this.inquiryId = inquiry?.inquiryId || null;

    // Create reactive form
    this.inquiryForm = this.fb.group({
      inquiryId: [inquiry?.inquiryId || null],
      name: [inquiry?.name ],
      email: [inquiry?.email ],
      phone: [inquiry?.phone || ''],
      subject: [inquiry?.subject ],
      message: [inquiry?.message || ''],
      remarks: [inquiry?.remarks || ''],
      status: [inquiry?.status || 'pending'],
      assignedTo: [inquiry?.assignedTo || ''],
      businessId: [this.businessId]
    });

    // Load staff list for Assigned To dropdown
    this.loadStaffList();
  }

  loadStaffList() {
    this.inquiryService.getAllInquiry().subscribe({
      next: res => {
        if (res.status) {
          this.staffList = res.data;
        }
      },
      error: () => this.toastr.error('Failed to load staff list')
    });
  }

  addInquiry() {
    this.inquiryForm.markAllAsTouched();
    if (this.inquiryForm.invalid) return;

    this.isLoading = true;
    const payload = this.inquiryForm.value;

    const request$ = this.inquiryId
      ? this.inquiryService.updateInquiry(payload)
      : this.inquiryService. addInquiry(payload);

    request$.subscribe({
      next: res => {
        this.isLoading = false;
        if (res.status) {
          this.toastr.success(
            this.inquiryId ? 'Inquiry updated successfully' : 'Inquiry created successfully'
          );
          this.router.navigate(['/inquiry/inquiry-list']);
        } else {
          this.toastr.error(res.message || 'Operation failed');
        }
      },
      error: () => {
        this.isLoading = false;
        this.toastr.error('Server error');
      }
    });
  }

}
