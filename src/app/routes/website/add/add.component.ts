import { CommonModule } from '@angular/common';
import { Component, Inject, inject, OnInit } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '@core/authentication';
import { ToastrService } from 'ngx-toastr';
import { WebsiteService } from '../website.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-add',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,  
    FormsModule,   
    MatButtonModule,
    MatSnackBarModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule
  ],
  templateUrl: './add.component.html',
  styleUrls: ['./add.component.scss']
})
export class AddComponent implements OnInit  {
  private fb = inject(FormBuilder);
  private toastService = inject(ToastrService);
  private authService = inject(AuthService);
  private dialogRef = inject(MatDialogRef<AddComponent>);
  private websiteService = inject(WebsiteService); 
   businessId: number = 0;
   businessSub!: Subscription;

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {
    console.log('Dialog opened with:', data); // Text / Gallery / PDF
  }
  ngOnInit(): void {

    this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;
    
       });  }

  // 👇 helpers
  get isText() {
    return this.data?.type === 'Text';
  }

  get isGallery() {
    return this.data?.type === 'Gallery';
  }

  get isPdf() {
    return this.data?.type === 'PDF';
  }

  closeDialog() {
    this.dialogRef.close();
  }
  selectedPdfFile: File | null = null;
  selectedPdfName: string = '';
  pdfLabel: string = '';  textValue: string = '';
  textSize: string = 'medium';

  onPdfSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedPdfFile = file;
      this.selectedPdfName = file.name;  // show filename
    } else {
      this.selectedPdfFile = null;
      this.selectedPdfName = '';
    }
  }

 
  galleryLabel: string = '';
  selectedGalleryFiles: string[] = []; // preview
  galleryFiles: File[] = [];           // actual files

  onGallerySelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      Array.from(input.files).forEach(file => {
        this.galleryFiles.push(file);

        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.selectedGalleryFiles.push(e.target.result);
        };
        reader.readAsDataURL(file);
      });
    }
  }

  removeImage(index: number) {
    this.selectedGalleryFiles.splice(index, 1);
    this.galleryFiles.splice(index, 1);
  }


// saveElement() {
//   const formData = new FormData();
//   //  console.log(this.data.contentId)
//   // Static or prefilled values
//   formData.append('itemId', this.data?.itemId || '0');
//   formData.append('displayName', this.data?.type || '');
//   formData.append('colapsImage', '');
//   formData.append('extra', '');
//   formData.append('isVisibled', '1');
//   formData.append('modifiedDate', new Date().toISOString());
//   formData.append('modifiedBy', 'admin');
//   formData.append('isActive', '1');
//   formData.append('createdDate', new Date().toISOString());
//   formData.append('createdBy', 'admin');
//   formData.append('isDeleted', '0');
//   formData.append('businessId', this.businessId.toString());

//   // ✅ Include contentId
//   formData.append('contentId', this.data.contentId);

//   // ✅ Handle TEXT Element
//   if (this.isText) {
//     const textValue = (document.getElementById('enterText') as HTMLInputElement)?.value || '';
//     const textSize = (document.getElementById('textSize') as HTMLSelectElement)?.value || '';

//     const value = {
//       type: 'text',
//       content: textValue,
//       size: textSize
//     };

//     formData.append('label', 'Text Label');
//     formData.append('value', JSON.stringify(value));
//   }

//   // ✅ Handle PDF Element
//   if (this.isPdf) {
//     const value = {
//       type: 'pdf',
//       selectedPdf: this.selectedPdfName || ''
//     };

//     formData.append('label', this.pdfLabel);
//     formData.append('value', JSON.stringify(value));

//     if (this.selectedPdfFile) {
//       formData.append('pdf', this.selectedPdfFile);
//     }
//   }

//   // ✅ Handle Gallery Element
//   if (this.isGallery) {
//     const selectedImages = this.galleryFiles.map(f => f.name);

//     const value = {
//       type: 'gallery',
//       selectedImages: selectedImages
//     };

//     formData.append('label', this.galleryLabel);
//     formData.append('value', JSON.stringify(value));

//     this.galleryFiles.forEach(file => {
//       formData.append('images[]', file);
//     });
//   }

//   // ✅ Send request to backend
//   this.websiteService.createElement(formData).subscribe({
//     next: (res: any) => {
//       this.toastService.success('Element created successfully!', 'Success');
//       this.dialogRef.close(true);
//     },
//     error: (err) => {
//       console.error('Error creating element:', err);
//       this.toastService.error('Failed to create element.', 'Error');
//     }
//   });
// }

  saveElement() {
    const formData = new FormData();

    formData.append('itemId', this.data?.itemId || '0');
    formData.append('displayName', this.data?.type || '');
    formData.append('colapsImage', '');
    formData.append('extra', '');
    formData.append('isVisibled', '1');
    formData.append('modifiedDate', new Date().toISOString());
    formData.append('modifiedBy', 'admin'); 
    formData.append('isActive', '1');
    formData.append('createdDate', new Date().toISOString());
    formData.append('createdBy', 'admin');
    formData.append('isDeleted', '0');
    formData.append('businessId', this.businessId.toString());
    formData.append('contentId', this.data.contentId);

    if (this.isText) {
      formData.append('label', 'Text Label');
      formData.append(
        'value',
        (document.getElementById('enterText') as HTMLInputElement)?.value || ''
      );
      formData.append(
        'extra',
        (document.getElementById('textSize') as HTMLSelectElement)?.value || ''
      );
    }

    if (this.isPdf) {
      formData.append('label', this.pdfLabel);
      formData.append('value', this.selectedPdfName || '');
      if (this.selectedPdfFile) {
        formData.append('pdfFile', this.selectedPdfFile);
      }
    }

    if (this.isGallery) {
      formData.append('label', this.galleryLabel);
      formData.append('value', this.galleryFiles.map(f => f.name).join(','));
      this.galleryFiles.forEach(file => {
        formData.append('galleryFiles[]', file);
      });
    }

    this.websiteService.createElement(formData).subscribe({
      next: (res: any) => {
        this.toastService.success('Element created successfully!', 'Success');
        this.dialogRef.close(true);
      },
      error: (err) => {
        console.error('Error creating element:', err);
        this.toastService.error('Failed to create element.', 'Error');
      }
    });
  }


}
