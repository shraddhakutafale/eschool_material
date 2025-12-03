import { Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { NaacService } from '../naac.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-document-management',
  standalone: true,
  imports: [    
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    CommonModule
  ],
  templateUrl: './document-management.component.html',
  styleUrl: './document-management.component.scss'
})
export class DocumentManagementComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<DocumentManagementComponent>);
  private naacService = inject(NaacService);
  private toast = inject(ToastrService);
  private authService = inject(AuthService);

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  documentForm!: FormGroup;
  fileAcceptType: string = '';
  fileError: string = '';
  base64File: string | null = null;

  businessId = 0;
  businessSub!: Subscription;

  ngOnInit(): void {
    this.documentForm = this.fb.group({
      name: ['', Validators.required],
      type: ['', Validators.required],
      file: [null, Validators.required],
      businessId: ['']
    });

    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
      this.documentForm.patchValue({ businessId: this.businessId });
    });
  }

  onTypeChange(event: any) {
    const type = event.target.value;
    if (type === 'jpeg') {
      this.fileAcceptType = 'image/jpeg,image/jpg,image/png';
    } else if (type === 'pdf') {
      this.fileAcceptType = 'application/pdf';
    } else {
      this.fileAcceptType = '';
    }

    this.fileError = '';
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    const type = this.documentForm.get('type')?.value;

    if (file) {
      const isValidImage = type === 'jpeg' && file.type.startsWith('image/');
      const isValidPdf = type === 'pdf' && file.type === 'application/pdf';

      if (!isValidImage && !isValidPdf) {
        this.fileError = `Invalid file. Please select a valid ${type.toUpperCase()} file.`;
        this.documentForm.patchValue({ file: null });
        return;
      }

      this.documentForm.patchValue({ file });
      this.fileError = '';
    }
  }

  base64ToBlob(base64Data: string, mimeType: string): Blob {
    const byteCharacters = atob(base64Data.split(',')[1]);
    const byteArrays = [];
    for (let offset = 0; offset < byteCharacters.length; offset += 512) {
      const slice = byteCharacters.slice(offset, offset + 512);
      const byteNumbers = new Array(slice.length).fill(0).map((_, i) => slice.charCodeAt(i));
      byteArrays.push(new Uint8Array(byteNumbers));
    }
    return new Blob(byteArrays, { type: mimeType });
  }

submit() {
  this.documentForm.markAllAsTouched();
  if (this.documentForm.valid) {
    const formData = new FormData();
    const formValue = this.documentForm.value;

    // Append form data
    formData.append('name', formValue.name);
    formData.append('type', formValue.type);
    formData.append('businessId', formValue.businessId.toString());

    // Append the file
    const file: File = formValue.file;
    formData.append('file', file, file.name);

    // Call the service to upload the file
    this.naacService.addNaac(formData).subscribe({
      next: (res) => {
        if (res.status) {
          this.toast.success('Document added successfully');
          this.dialogRef.close(true); // Close dialog on success
        } else {
          this.toast.error('Failed to add document');
        }
      },
      error: (err) => {
        this.toast.error('Server Error');
      }
    });
  }
}

}

