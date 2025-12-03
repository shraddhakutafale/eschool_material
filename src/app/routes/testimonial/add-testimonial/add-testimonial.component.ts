import {
  Component,
  ElementRef,
  inject,
  ViewChild,
  AfterViewInit,
  Renderer2,
  Inject,
}  from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatNativeDateModule, MatOptionModule } from '@angular/material/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ToastrService } from 'ngx-toastr';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { CropperComponent } from '@shared';
import { environment } from '@env/environment';
import { TestimonialService } from '../testimonial.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';
import { LoadingSpinnerComponent } from '@shared/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-add-testimonial',
  templateUrl: './add-testimonial.component.html',
  styleUrls: ['./add-testimonial.component.scss'],

   standalone: true,
    imports: [
      CommonModule,
         MatDialogModule,
         MatButtonModule,
         MatFormFieldModule,
         MatSelectModule,
         MatCardModule,
         MatButtonModule,
         MatIconModule,
         MatInputModule,
         MatDatepickerModule,
         MatNativeDateModule,
         ReactiveFormsModule,
         MatTooltipModule,
         MatCardModule,
         MtxDialogModule,
         LoadingSpinnerComponent

    ]
})
export class AddTestimonialComponent implements AfterViewInit {
  private dialog = inject(MtxDialog);
   private readonly sanitizer = inject(DomSanitizer);
   @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
   testimonialImages: any[] = [];
   profilePic: string | null = null;
   private readonly testimonialService = inject(TestimonialService);
  private readonly authService = inject(AuthService);

  businessId: number = 0;
  businessSub!: Subscription;
   testimonial: any;
   testimonialId: string | null = null;
   private readonly toastService = inject(ToastrService);
   private fb = inject(FormBuilder);
   imageChangedEvent: Event | null = null;
   croppedImage = '';
   units: any[] = [];
   itemCategories: any[] = [];
   testimonialForm: FormGroup<any>;
   private readonly el = inject(ElementRef);
   private readonly renderer = inject(Renderer2);
   @Inject(MAT_DIALOG_DATA) public data: any;
   private readonly router = inject(Router);
   private readonly route = inject(ActivatedRoute);
   public path: string = environment.uploadUrl;
    isUploading = false;


  constructor() {
    this.testimonialForm = this.fb.group({
      testimonialId: [''],
      name: ['', [Validators.required]],
      rating: [''],
      designation: [''],
      message: ['', [Validators.required]],
      profilePic: [null],
      businessId: [this.businessId],
    });

    const  testimonial = history.state. testimonial;

    // Check if the staff is available in the state
    if ( testimonial) {
      console.log('Editing vendor with data:',  testimonial);
      this.setExistingImage(this.path +  testimonial.profilePic);

      this. testimonial =  testimonial; // Assign the passed staff data
      this.createForm( testimonial); // Pass the staff to pre-fill the form
    } else {
      console.log('Creating a new vendor');
      this.createForm(); // Empty form for creating a new staff
    }
  }

  createForm( testimonial: any = {}): void {
    this.testimonialForm = this.fb.group({
      testimonialId: [ testimonial.testimonialId],
      name: [ testimonial.name, [Validators.required]],
      designation: [ testimonial.designation],
      message: [ testimonial. message, [Validators.required]],
      profilePic: [testimonial.profilePic],
      rating: [testimonial.rating],
      businessId: [testimonial.businessId],
    });
  }



  ngAfterViewInit(): void {
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
    });
    const buttons = this.el.nativeElement.querySelectorAll('.size-btn');

    buttons.forEach((button: HTMLElement) => {
      this.renderer.listen(button, 'click', () => {
        // Remove 'active' class from all buttons
        buttons.forEach((btn: HTMLElement) => this.renderer.removeClass(btn, 'active'));

        // Add 'active' class to the clicked button
        this.renderer.addClass(button, 'active');
      });
    });
  }


onFileChange(event: any) {
  const file = event.target.files[0];

  if (file) {
    this.isUploading = true;

    const dialog = this.dialog.originalOpen(CropperComponent, {
      data: { event: event, cropRatio: 1 },
    });

    dialog.afterClosed().subscribe((cropped: any) => {
      if (cropped) {
        console.log('Cropped result:', cropped);

        // If cropper already returns base64 string
        if (typeof cropped === 'string') {
          this.setPreview(cropped);
        } 
        // If cropper returns a File/Blob
        else {
          const reader = new FileReader();
          reader.onload = (e: any) => {
            const base64 = e.target?.result as string;
            console.log('FileReader Result:', base64);
            this.setPreview(base64);
          };
          reader.readAsDataURL(cropped);
        }
      } else {
        this.isUploading = false;
      }
    });
  }
}

private setPreview(image: string) {
  const uploadBox = this.el.nativeElement.querySelector('.upload-box');
  this.renderer.setStyle(uploadBox, 'background-image', `url(${image})`);
  this.profilePic = image;
  this.isUploading = false;
}


  setExistingImage(imagePath: string) {
    if (imagePath) {
      setTimeout(() => {
        const uploadBox = this.el.nativeElement.querySelector('.upload-box');
        if (uploadBox) {
          this.renderer.setStyle(uploadBox, 'background-image', `url(${imagePath})`);
        }
      }, 0);
    }
  }

  openFileChooser() {
    this.fileInput.nativeElement.click();
  }

  base64ToBlob(base64Data: string): Blob {
    const byteCharacters = atob(base64Data.split(',')[1]);
    const byteArrays = [];
    for (let offset = 0; offset < byteCharacters.length; offset += 1024) {
      const slice = byteCharacters.slice(offset, offset + 1024);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      byteArrays.push(new Uint8Array(byteNumbers));
    }
    return new Blob(byteArrays, { type: 'image/jpeg' });
  }

  addTestimonial(): void {
    this.testimonialForm.markAllAsTouched();
    if (this.testimonialForm.valid) {
      const formData = new FormData();

      // Append all form data (other service details)
      for (const key in this.testimonialForm.value) {
        if (Object.prototype.hasOwnProperty.call(this.testimonialForm.value, key)) {
          const value = this.testimonialForm.value[key] ? this.testimonialForm.value[key] : '-';
          formData.append(key, value);
          }
      }

      // Convert and append the cover image (base64 to Blob)
      if (this.profilePic) {
        const profilePicBlob = this.base64ToBlob(this.profilePic);
        formData.append('profilePic', profilePicBlob, 'cover_image.jpg'); // Append as binary data
      }

    // Check if testimonialId exists to decide whether to update or add
    if (this.testimonialForm.value.testimonialId) {
      // Update existing Testimonial
      formData.append('businessId', this.businessId.toString());
      this.testimonialService.updateTestimonials(formData).subscribe((res) => {
        if (res.status) {
          this.toastService.success('Testimonial updated successfully');
          this.router.navigate(['/testimonial/testimonial-list']); // Redirect after success
        } else {
          this.toastService.error('Testimonial not updated');
        }
      });
      } else {
        // Add new service
        formData.append('businessId', this.businessId.toString());
        this.testimonialService.addTestimonials(formData).subscribe(res => {
          if (res.status) {
            this.toastService.success('Testimonial added successfully');
            this.router.navigate(['/testimonial/testimonial-list']); // Redirect after success
          } else {
            this.toastService.error('Testimonial not added');
          }
        });
      }
    } else {
      console.log('Form is invalid');
    }
  }
}
