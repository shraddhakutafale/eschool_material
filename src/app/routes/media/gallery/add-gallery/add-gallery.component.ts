import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  Renderer2,
  AfterViewInit,
  inject,
  ViewChild,
  Inject,
  OnInit,
} from '@angular/core';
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
import { DomSanitizer } from '@angular/platform-browser';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { CropperComponent } from '@shared';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '@env/environment';
import { MediaService } from '../media.service';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';
import { EventService } from 'app/routes/event/event.service';
import { LoadingSpinnerComponent } from "@shared/loading-spinner/loading-spinner.component";

@Component({
  selector: 'app-add-gallery',
  standalone: true,
  imports: [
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
    LoadingSpinnerComponent
],
  templateUrl: './add-gallery.component.html',
  styleUrls: ['./add-gallery.component.scss'],
})
export class AddGalleryComponent implements AfterViewInit, OnInit {
  private dialog = inject(MtxDialog);
  private readonly sanitizer = inject(DomSanitizer);
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  galleryImages: string[] = [];          // preview + base64/new image urls
  coverImage: string | null = null;
  removedImages: string[] = [];          // track deleted old images

  private readonly mediaService = inject(MediaService);
  gallery: any = {};
  private readonly toastService = inject(ToastrService);
  private fb = inject(FormBuilder);

  galleryForm: FormGroup<any>;
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  @Inject(MAT_DIALOG_DATA) public data: any;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly businessContext = inject(BusinessContextService);
  private readonly authService = inject(AuthService);
  private readonly eventService = inject(EventService);

  public path: string = environment.uploadUrl;
  businessId = 0;
  businessSub!: Subscription;
  eventList: any[] = [];
   isUploading = false; 

 constructor() {
  this.galleryForm = this.fb.group({
    galleryId: [''],
    type: ['gallery', [Validators.required]],
    galleryTitle: ['', [Validators.required]],
    galleryDescription: [''],
    coverImage: [null],
    galleryImages: [null],
    businessId: [''],
  });

  const gallery = history.state.gallery;
  if (gallery) {
    this.gallery = gallery;

    // Set cover image exactly as stored
    if (gallery.coverImage) {
      this.setExistingImage(this.path + gallery.coverImage);
    }

    // Initialize form and gallery images exactly as stored
    this.createForm(gallery);

    if (gallery.galleryImages) {
      // Split DB string and keep each image exactly
      const images = gallery.galleryImages.split(',');
      this.galleryImages = images.map((img) =>
        img.startsWith('exEducationTraining/galleryImages/')
          ? this.path + img
          : this.path + 'exEducationTraining/galleryImages/' + img
      );
    }
  } else {
    this.createForm();
  }
}

  ngOnInit(): void {
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
    });

    this.galleryForm.get('type')?.valueChanges.subscribe((val) => {
      if (val === 'event') {
        this.loadEventNames();
      }
    });
  }

  createForm(gallery: any = {}): void {
    this.galleryForm = this.fb.group({
      galleryId: [gallery.galleryId],
      type: [gallery.type || 'gallery', [Validators.required]],
      galleryTitle: [gallery.galleryTitle, [Validators.required]],
      coverImage: [gallery.coverImage],
      galleryImages: [gallery.galleryImages],
      galleryDescription: [gallery.galleryDescription],
      businessId: [gallery.businessId],
    });

    if (gallery.galleryImages) {
      const images = gallery.galleryImages.split(',');
      this.galleryImages = images.map((img) =>
        img.startsWith('exEducationTraining/galleryImages/')
          ? this.path + img
          : this.path + 'exEducationTraining/galleryImages/' + img
      );
    }
  }

  get titleLabel(): string {
    return this.galleryForm.get('type')?.value === 'event' ? 'Event Name' : 'Gallery Title';
  }
  get descLabel(): string {
    return this.galleryForm.get('type')?.value === 'event' ? 'Event Description' : 'Gallery Description';
  }

  ngAfterViewInit(): void {
    const buttons = this.el.nativeElement.querySelectorAll('.size-btn');
    buttons.forEach((button: HTMLElement) => {
      this.renderer.listen(button, 'click', () => {
        buttons.forEach((btn: HTMLElement) => this.renderer.removeClass(btn, 'active'));
        this.renderer.addClass(button, 'active');
      });
    });
  }

  loadEventNames() {
    const params = {
      page: 1,
      perPage: 1000,
      sortField: 'eventId',
      sortOrder: 'desc',
      search: '',
      filter: {},
      businessId: this.businessId,
    };

    this.eventService.getAllEventPaging(params).subscribe((res) => {
      this.eventList = res.data || [];
    });
  }

onFileChange(event: any) {
  const file = event.target.files[0];

  if (file) {
    this.isUploading = true;

    const dialog = this.dialog.originalOpen(CropperComponent, {
      data: { event, cropRatio: 1 },
    });

    dialog.afterClosed().subscribe((croppedResult: any) => {
      if (croppedResult) {
        // Case 1: cropper already returns base64
        if (typeof croppedResult === 'string') {
          this.setPreview(croppedResult);
        } 
        // Case 2: cropper returns Blob/File
        else {
          const reader = new FileReader();
          reader.onload = (e: any) => {
            const base64 = e.target?.result as string;
            this.setPreview(base64);
          };
          reader.readAsDataURL(croppedResult);  // ✅ use cropped result, not original file
        }
      } else {
        // ❌ User closed cropper → stop uploading
        this.isUploading = false;
      }

      // Reset file input so same image can be selected again
      event.target.value = '';
    });
  }
}

private setPreview(image: string) {
  const uploadBox = this.el.nativeElement.querySelector('.upload-box');
  this.renderer.setStyle(uploadBox, 'background-image', `url(${image})`);
  this.coverImage = image;
  this.isUploading = false;
}


  onFileSelected(event: any) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      Array.from(input.files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          const imageUrl = e.target.result as string;
          this.galleryImages.push(imageUrl);
        };
        reader.readAsDataURL(file);
      });
    }
  }
removeImage(index: number) {
  const removed = this.galleryImages[index];

  if (removed) {
    if (!removed.startsWith('data:')) {
      // Existing server image → normalize path
      const relativePath = removed.replace(this.path, '');
      if (!this.removedImages.includes(relativePath)) {
        this.removedImages.push(relativePath);
      }
    }
    // Remove from preview array
    this.galleryImages.splice(index, 1);

    // ✅ Show toaster success
    this.toastService.success('Image removed successfully');
  }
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
    const contentType = base64Data.split(';')[0].split(':')[1]; // image/png or image/jpeg
    const byteCharacters = atob(base64Data.split(',')[1]);
    const byteArrays = [];
    for (let offset = 0; offset < byteCharacters.length; offset += 1024) {
      const slice = byteCharacters.slice(offset, offset + 1024);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }
    return new Blob(byteArrays, { type: contentType });
  }

 addGallery(): void {
  this.galleryForm.markAllAsTouched();
  if (!this.galleryForm.valid) return;

  this.galleryForm.patchValue({
    businessId: this.businessId || 0,
    type: this.galleryForm.get('type')?.value || 'gallery',
  });

  const formData = new FormData();
  const exclude = ['galleryImages', 'coverImage'];
  for (const key in this.galleryForm.value) {
    if (Object.prototype.hasOwnProperty.call(this.galleryForm.value, key) && !exclude.includes(key)) {
      formData.append(key, this.galleryForm.value[key] ?? '');
    }
  }

  // Cover image
  if (this.coverImage && this.coverImage.startsWith('data:')) {
    const coverImageBlob = this.base64ToBlob(this.coverImage);
    formData.append('coverImage', coverImageBlob, 'cover_image.jpg');
  } else if (this.gallery.coverImage) {
    formData.append('coverImageOld', this.gallery.coverImage);
  }

  const keptImages: string[] = [];
  this.galleryImages.forEach((img) => {
    if (!img) return;

    if (img.startsWith('data:')) {
      const mime = img.split(';')[0].split(':')[1]; 
      const ext = mime.split('/')[1] || 'jpg';
      const blob = this.base64ToBlob(img);
      const filename = `${Date.now()}_${Math.random().toString(36).substring(2, 10)}.${ext}`;
      formData.append('images[]', blob, filename);
    } else {
      const normalized = img.replace(this.path, '');
      keptImages.push(normalized);
    }
  });

  if (keptImages.length > 0) {
    formData.append('existingImages', keptImages.join(','));
  }

  this.removedImages.forEach((img) => {
    const normalizedRemoved = img.startsWith(this.path) ? img.replace(this.path, '') : img;
    formData.append('removedImages[]', normalizedRemoved);
  });

  this.isUploading = true; // ✅ show spinner

  const request$ = this.galleryForm.value.galleryId
    ? this.mediaService.updateGallery(formData)
    : this.mediaService.addGallery(formData);

  request$.subscribe({
    next: (res) => {
      this.isUploading = false; // ✅ hide spinner
      if (res.status) {
        this.toastService.success(this.galleryForm.value.galleryId ? 'Updated successfully' : 'Added successfully');
        this.router.navigate(['/gallery/gallery']);
      } else {
        this.toastService.error(this.galleryForm.value.galleryId ? 'Update failed' : 'Add failed');
      }
    },
    error: (err) => {
      this.isUploading = false; // ✅ hide spinner on error
      this.toastService.error('Something went wrong!');
      console.error(err);
    }
  });
}

}
