import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  Renderer2,
  ViewChild,
  inject,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators as NgValidators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import {
  MatDatepickerModule,
} from '@angular/material/datepicker';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '@env/environment';
import { CropperComponent } from '@shared/components';
import { InventoryService } from 'app/routes/inventory/inventory.service';
import { AddCategoryDialogComponent } from 'app/routes/link/add-category-dialog/add-category-dialog.component';
import { LinkService } from 'app/routes/link/link.service';
import { ToastrService } from 'ngx-toastr';
import { SettingsService } from '../settings.service';
import { AuthService } from '@core/authentication/auth.service';
import { Subscription } from 'rxjs';
import { LoadingSpinnerComponent } from '@shared/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-link',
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
    ReactiveFormsModule,
    MatTooltipModule,
    MtxDialogModule,
    LoadingSpinnerComponent
    
  ],
  templateUrl: './link.component.html',
  styleUrl: './link.component.scss',
})
export class LinkComponent implements AfterViewInit {
  private dialog = inject(MtxDialog);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly settingsService = inject(SettingsService);
  private readonly inventoryService = inject(InventoryService);
  private readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastrService);
  private fb = inject(FormBuilder);
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  @Inject(MAT_DIALOG_DATA) public data: any;
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
isUploading = false;

  linkForm: FormGroup;
  profilePic: string | null = null;
  linkImages: any[] = [];
  croppedImage = '';
  units: any[] = [];
  itemCategories: any[] = [];
  link: any = {};
  itemId: string | null = null;
  imageChangedEvent: Event | null = null;
  path: string = environment.uploadUrl;
  businessId = 0;
  businessSub!: Subscription;

  constructor() {
    this.linkForm = this.fb.group({
      linkId: [''],
      categoryName: ['', [NgValidators.required]],
      labelName: ['', [NgValidators.required]],
      link: ['', [NgValidators.required]],
      profilePic: [null],
      businessId: [''],
    });

    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;

      const link = history.state.link;
      if (link) {
        console.log('Editing link with data:', link);
        this.setExistingImage(this.path + link.profilePic);
        this.link = link;
        this.createForm(link);
      } else {
        console.log('Creating a new link');
        this.createForm();
      }
    });
  }

  createForm(link: any = {}): void {
    this.linkForm = this.fb.group({
      linkId: [link.linkId || ''],
      categoryName: [link.categoryName || '', [NgValidators.required]],
      labelName: [link.labelName || '', [NgValidators.required]],
      link: [link.link || '', [NgValidators.required]],
      profilePic: [link.profilePic || ''],
      businessId: [this.businessId],
    });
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

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      const dialog = this.dialog.originalOpen(CropperComponent, {
        data: { event: event, cropRatio: 1 },
      });
      dialog.afterClosed().subscribe((result: any) => {
        if (result) {
          const reader = new FileReader();
          reader.onload = (e: any) => {
            const result = e.target?.result as string;
            const uploadBox = this.el.nativeElement.querySelector('.upload-box');
            this.renderer.setStyle(uploadBox, 'background-image', `url(${result})`);
            this.profilePic = result;
          };
          reader.readAsDataURL(result);
        }
      });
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

  onFileSelected(event: any) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      if (file) {
        const dialog = this.dialog.originalOpen(CropperComponent, {
          data: event,
        });
        dialog.afterClosed().subscribe((result: any) => {
          if (result) {
            const reader = new FileReader();
            reader.onload = (e: any) => {
              const result = e.target?.result as string;
              this.linkImages.push(result);
            };
            reader.readAsDataURL(result);
          }
        });
      }
    }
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
      const byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }
    return new Blob(byteArrays, { type: 'image/jpeg' });
  }

  onAddCategory(): void {
    const dialogRef = this.dialog.originalOpen(AddCategoryDialogComponent, {
      width: '800px',
      data: {},
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.categoryName) {
        const newCategory = {
          categoryName: this.itemCategories.length + 1,
          itemCategoryName: result.categoryName,
        };
        this.itemCategories.push(newCategory);
        this.linkForm.get('categoryName')?.setValue(newCategory.categoryName);
      }
    });
  }

  onDeleteCategory(): void {
    const selectedId = this.linkForm.get('categoryName')?.value;
    this.itemCategories = this.itemCategories.filter(
      (c) => c.categoryName !== selectedId
    );
    this.linkForm.get('categoryName')?.reset();
  }
addLink(): void {
  this.linkForm.markAllAsTouched();
  if (!this.linkForm.valid) return;

  const formData = new FormData();
  for (const key in this.linkForm.value) {
    if (Object.prototype.hasOwnProperty.call(this.linkForm.value, key)) {
      const value = this.linkForm.value[key] ? this.linkForm.value[key] : '-';
      formData.append(key, value);
    }
  }

  formData.append('itemTypeId', '2');
  formData.append('businessId', this.businessId.toString());

  if (this.profilePic) {
    const profilePicBlob = this.base64ToBlob(this.profilePic);
    formData.append('profilePic', profilePicBlob, 'cover_image.jpg');
  }

  this.linkImages.forEach((linkImage, index) => {
    const imageBlob = this.base64ToBlob(linkImage);
    formData.append('images', imageBlob, `link_image_${index}.jpg`);
  });

  this.isUploading = true; // ✅ show spinner

  const request$ = this.linkForm.value.linkId
    ? this.settingsService.updateLink(formData)
    : this.settingsService.addLink(formData);

  request$.subscribe({
    next: (res) => {
      this.isUploading = false; // ✅ hide spinner
      if (res.status) {
        this.toastService.success(this.linkForm.value.linkId ? 'Link updated successfully' : 'Link added successfully');
        this.router.navigate(['/settings/add-links']);
      } else {
        this.toastService.error(this.linkForm.value.linkId ? 'Link update failed' : 'Link add failed');
      }
    },
    error: (err) => {
      this.isUploading = false; // ✅ hide spinner on error
      console.error(err);
      this.toastService.error('Something went wrong!');
    }
  });
}

}
