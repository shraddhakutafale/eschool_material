import { CommonModule } from '@angular/common';
import { Component, ElementRef, Renderer2, AfterViewInit, inject, ViewChild, Inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule, MatOptionModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { DomSanitizer } from '@angular/platform-browser';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { CropperComponent } from '@shared';
import { ToastrService } from 'ngx-toastr';
import { InventoryService } from 'app/routes/inventory/inventory.service';
import { ActivatedRoute, Router } from '@angular/router';
import { SlideService } from '../slide.service';
import { environment } from '@env/environment';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core/authentication/auth.service';
import { LoadingSpinnerComponent } from '@shared/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-add-slide',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatSlideToggleModule,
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
    MtxDialogModule,
    LoadingSpinnerComponent
  ],
  templateUrl: './add-slide.component.html',
  styleUrls: ['./add-slide.component.scss']
})
export class AddSlideComponent implements AfterViewInit {
  private dialog = inject(MtxDialog);
  private readonly sanitizer = inject(DomSanitizer);
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  profilePic: string | null = null;
  private readonly slideService = inject(SlideService);
  private readonly inventoryService = inject(InventoryService);
  private readonly businessContext = inject(BusinessContextService);
  isUploading = false;

  slide: any = {};
  slideId: string | null = null;
  private readonly toastService = inject(ToastrService);
  private fb = inject(FormBuilder);
  businessId: number = 0;
  businessSub!: Subscription;
  slideForm: FormGroup<any>;
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  @Inject(MAT_DIALOG_DATA) public data: any;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  public path: string = environment.uploadUrl;
  private readonly authService = inject(AuthService);
  isLoading = false;

constructor() {
  this.slideForm = this.fb.group({
    slideId: [''],
    title: ['', [Validators.required]],
    content: [''],
    profilePic: ['', [Validators.required]],
    buttonText: [''],
    buttonUrl: [''],
    businessId: [''],
  });

  const slide = history.state.slide;
  if (slide) {
    this.setExistingImage(this.path + slide.profilePic);
    this.slide = slide;
    this.createForm(slide);
  } else {
    this.createForm();
  }

  // Listen to showButton toggle changes
  this.slideForm.get('showButton')?.valueChanges.subscribe(show => {
    const buttonText = this.slideForm.get('buttonText');
    const buttonUrl = this.slideForm.get('buttonUrl');

    if (show) {
      buttonText?.setValidators([Validators.required]);
      buttonUrl?.setValidators([Validators.required]);
    } else {
      buttonText?.clearValidators();
      buttonUrl?.clearValidators();
    
    }

    buttonText?.updateValueAndValidity();
    buttonUrl?.updateValueAndValidity();
  });
}

  createForm(slide: any = {}): void {
    this.slideForm = this.fb.group({
      slideId: [slide.slideId],
      title: [slide.title, [Validators.required]],
      buttonText: [slide.buttonText],
      content: [slide.content],
      buttonUrl: [slide.buttonUrl],
      profilePic: [slide.profilePic, [Validators.required]],
      businessId: [slide.businessId],
    });
  }

  ngAfterViewInit(): void {
    this.authService.user().subscribe(user => {
      this.slideForm.value.businessId = this.businessId || 0;
    });
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    this.isUploading = true;
    const dialog = this.dialog.originalOpen(CropperComponent, {
      data: { event: event, cropRatio: 5 / 2 }
    });

    dialog.afterClosed().subscribe((cropped: any) => {
      if (cropped) {
        if (typeof cropped === 'string') {
          this.setPreview(cropped);
        } else {
          const reader = new FileReader();
          reader.onload = (e: any) => this.setPreview(e.target?.result);
          reader.readAsDataURL(cropped);
        }
      } else {
        this.isUploading = false;
      }
    });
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
        if (uploadBox) this.renderer.setStyle(uploadBox, 'background-image', `url(${imagePath})`);
      }, 0);
    }
  }

  base64ToBlob(base64Data: string): Blob {
    const byteCharacters = atob(base64Data.split(',')[1]);
    const byteArrays = [];
    for (let offset = 0; offset < byteCharacters.length; offset += 1024) {
      const slice = byteCharacters.slice(offset, offset + 1024);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) byteNumbers[i] = slice.charCodeAt(i);
      byteArrays.push(new Uint8Array(byteNumbers));
    }
    return new Blob(byteArrays, { type: 'image/jpeg' });
  }

addSlide(): void {
  this.slideForm.markAllAsTouched();
  if (!this.slideForm.valid) return;

  this.isLoading = true;
  const formData = new FormData();

  const formValue = { ...this.slideForm.value };
  formValue.showButton = formValue.showButton ? 1 : 0;

  const optionalFields = ['content', 'buttonText', 'buttonUrl'];
  optionalFields.forEach(field => {
    if (!formValue[field] || formValue[field] === 'null') {
      formValue[field] = '';
    }
  });

  for (const key in formValue) {
    if (formValue.hasOwnProperty(key)) {
      formData.append(key, formValue[key]);
    }
  }

  if (this.profilePic) {
    formData.append('profilePic', this.base64ToBlob(this.profilePic), 'cover_image.jpg');
  }

  const save$ = formValue.slideId
    ? this.slideService.updateSlide(formData)
    : this.slideService.addSlide(formData);

  save$.subscribe({
    next: res => {
      this.isLoading = false;
      if (res.status) {
        this.toastService.success(formValue.slideId ? 'Slide updated successfully' : 'Slide added successfully');
        this.router.navigate(['/slide/slide-list']);
      } else {
        this.toastService.error(formValue.slideId ? 'Slide not updated' : 'Slide not added');
      }
    },
    error: () => {
      this.isLoading = false;
      this.toastService.error('Something went wrong. Please try again.');
    }
  });
}


}
