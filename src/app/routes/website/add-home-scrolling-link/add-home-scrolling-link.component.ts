import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@core';
import { WebsiteService } from '../website.service';

@Component({
  selector: 'app-add-home-scrolling-link',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatButtonModule, MatSnackBarModule],
  templateUrl: './add-home-scrolling-link.component.html',
  styleUrl: './add-home-scrolling-link.component.scss'
})
export class AddHomeScrollingLinkComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private websiteService = inject(WebsiteService);
  private readonly toastService = inject(ToastrService);

  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<AddHomeScrollingLinkComponent>);

  scrollingForm!: FormGroup;
  businessId = 0;

  ngOnInit(): void {
    this.scrollingForm = this.fb.group({
      name: ['', Validators.required],
      type: ['', Validators.required],
      value: [''],
      fileValue: [null],
      originalName: [''],
      tag: [''],
      businessId: [''],
      createdBy: [''],
      modifiedBy: [''],
      createdDate: [new Date()],
      modifiedDate: [new Date()],
      isActive: [true],
      isDeleted: [false]
    });

    // get logged-in user’s businessId and patch form
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
      this.scrollingForm.patchValue({ 
        businessId: this.businessId,
        createdBy: user?.name || '',
        modifiedBy: user?.name || ''
      });
    });

    // handle validators based on type
    this.scrollingForm.get('type')?.valueChanges.subscribe((type) => {
      if (type === 'File') {
        this.scrollingForm.get('fileValue')?.setValidators([Validators.required]);
        this.scrollingForm.get('value')?.clearValidators();
      } else if (type === 'URL') {
        this.scrollingForm.get('value')?.setValidators([Validators.required]);
        this.scrollingForm.get('fileValue')?.clearValidators();
      } else {
        this.scrollingForm.get('value')?.clearValidators();
        this.scrollingForm.get('fileValue')?.clearValidators();
      }

      this.scrollingForm.get('value')?.updateValueAndValidity();
      this.scrollingForm.get('fileValue')?.updateValueAndValidity();
    });
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.scrollingForm.patchValue({
        fileValue: file,
        originalName: file.name
      });
    }
  }

  onSubmit() {
    if (this.scrollingForm.valid) {
      const formData = new FormData();
      formData.append('name', this.scrollingForm.value.name);
      formData.append('tag', this.scrollingForm.value.tag);
      formData.append('type', this.scrollingForm.value.type);
      formData.append('businessId', this.scrollingForm.value.businessId);
      formData.append('createdBy', this.scrollingForm.value.createdBy);
      formData.append('modifiedBy', this.scrollingForm.value.modifiedBy);
      formData.append('createdDate', this.scrollingForm.value.createdDate);
      formData.append('modifiedDate', this.scrollingForm.value.modifiedDate);
      formData.append('isActive', this.scrollingForm.value.isActive ? '1' : '0');
      formData.append('isDeleted', this.scrollingForm.value.isDeleted ? '1' : '0');

      if (this.scrollingForm.value.type === 'File') {
        formData.append('file', this.scrollingForm.value.fileValue);
        formData.append('originalName', this.scrollingForm.value.originalName);
      } else {
        formData.append('value', this.scrollingForm.value.value);
      }

      this.websiteService.createScrolling(formData).subscribe({
        next: (res: any) => {
          this.toastService.success('Scrolling item added successfully!', 'Success');
          this.dialogRef.close(true);
        },
        error: (err) => {
          console.error('Error adding scrolling item:', err);
          this.toastService.error('Failed to add scrolling item.', 'Error');
        }
      });
    } else {
      this.scrollingForm.markAllAsTouched();
      this.toastService.warning('Please fill all required fields.', 'Validation');
    }
  }
}
