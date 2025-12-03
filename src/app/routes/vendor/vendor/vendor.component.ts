import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  inject,
  OnInit,
  Renderer2,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatNativeDateModule, MatOptionModule } from '@angular/material/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ToastrService } from 'ngx-toastr';
import { VendorService } from 'app/routes/vendor.service';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { CropperComponent } from '@shared';
import { environment } from '@env/environment';

@Component({
  selector: 'app-vendor',
  templateUrl: './vendor.component.html',
  styleUrls: ['./vendor.component.scss'],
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
  ],
})
export class VendorComponent implements AfterViewInit {
  private dialog = inject(MtxDialog);
  private readonly sanitizer = inject(DomSanitizer);
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  staffImages: any[] = [];
  profilePic: string | null = null;
  private readonly vendorService = inject(VendorService);
  vendor: any;
  vendorId: string | null = null;
  private readonly toastService = inject(ToastrService);
  private fb = inject(FormBuilder);
  imageChangedEvent: Event | null = null;
  croppedImage = '';
  units: any[] = [];
  itemCategories: any[] = [];
  vendorForm: FormGroup<any>;
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  @Inject(MAT_DIALOG_DATA) public data: any;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  public path: string = environment.uploadUrl;

  constructor() {
    this.vendorForm = this.fb.group({
      vendorId: [''],
      vendorType: ['', [Validators.required]],
      name: ['', [Validators.required]],
      vendorCode: [''],
      gender: [''],
      mobileNo: ['', [Validators.required]],
      profilePic: [null],
      alternateMobileNo: [''],
      dateOfBirth: [''],
      emailId: ['', [Validators.required]],
      // address: [''],
    });

    const vendor = history.state.vendor;

    // Check if the staff is available in the state
    if (vendor) {
      console.log('Editing vendor with data:', vendor);
      this.setExistingImage(this.path + vendor.profilePic);

      this.vendor = vendor; // Assign the passed staff data
      this.createForm(vendor); // Pass the staff to pre-fill the form
    } else {
      console.log('Creating a new vendor');
      this.createForm(); // Empty form for creating a new staff
    }
  }

  createForm(vendor: any = {}): void {
    this.vendorForm = this.fb.group({
      vendorId: [vendor.vendorId],
      vendorType: [vendor.vendorType, [Validators.required]],
      name: [vendor.name, [Validators.required]],
      vendorCode: [vendor.vendorCode],
      gender: [vendor.gender],
      mobileNo: [vendor.mobileNo, [Validators.required, Validators.pattern(/^\d{10}$/)]],
      profilePic: [vendor.profilePic],
      alternateMobileNo: [vendor.alternateMobileNo],
      dateOfBirth: [vendor.dateOfBirth],
      emailId: [vendor.emailId, [Validators.required]],
      // address: [vendor.address, [Validators.required]],
    });
  }

  ngAfterViewInit(): void {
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
      const dialog = this.dialog.originalOpen(CropperComponent, {
        data: { event:event, cropRatio: 1 },
      });
      dialog.afterClosed().subscribe((result: any) => {
        if (result) {
          console.log(result);
          const reader = new FileReader();
          reader.onload = (e: any) => {
            // Create Object URL
            const result = e.target?.result as string;
            console.log('FileReader Result:', result);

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

  base64ToBlob(base64Data: string): Blob {
    const byteCharacters = atob(base64Data.split(',')[1]); // Decode the base64 string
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

    return new Blob(byteArrays, { type: 'image/jpeg' }); // Return as a Blob object (or change MIME type as needed)
  }
  addVendor(): void {
    this.vendorForm.markAllAsTouched();
    if (this.vendorForm.valid) {
      const formData = new FormData();

      // Replace null/undefined/empty string with '-'
      for (const key in this.vendorForm.value) {
        if (Object.prototype.hasOwnProperty.call(this.vendorForm.value, key)) {
          let value = this.vendorForm.value[key];
          value = (value === null || value === undefined || value === '') ? '-' : value;
          formData.append(key, value);
        }
      }

      // Append profilePic if available
      if (this.profilePic) {
        const profilePicBlob = this.base64ToBlob(this.profilePic);
        formData.append('profilePic', profilePicBlob, 'cover_image.jpg');
      }

      // Check if vendorId exists to decide update/add
      if (this.vendorForm.value.vendorId) {
        this.vendorService.updateVendor(formData).subscribe(res => {
          if (res.status) {
            this.toastService.success('Vendor updated successfully');
            this.router.navigate(['/vendor/vendor-list']);
          } else {
            this.toastService.error('Vendor not updated');
          }
        });
      } else {
        this.vendorService.addVendor(formData).subscribe(res => {
          if (res.status) {
            this.toastService.success('Vendor added successfully');
            this.router.navigate(['/vendor/vendor-list']);
          } else {
            this.toastService.error('Vendor not added');
          }
        });
      }
    } else {
      console.log('Form is invalid');
    }
  }
  }
