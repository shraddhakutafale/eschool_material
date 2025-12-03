import { CommonModule } from '@angular/common';
import { Component, ElementRef, Renderer2, AfterViewInit, inject, ViewChild, Inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule, MatOptionModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { CropperComponent } from '@shared';
import { AddItemCategoryComponent } from 'app/routes/inventory/add-item-category/add-item-category.component';

import { ToastrService } from 'ngx-toastr';
import { InventoryService } from 'app/routes/inventory/inventory.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from 'app/routes/product/product.service';
import { environment } from '@env/environment';
import { MatTabsModule } from '@angular/material/tabs';
import { QuillEditorComponent } from '@shared/components/quill-editor/quill-editor.component';
import { Subscription } from 'rxjs';
import { BusinessContextService } from 'app/routes/business-context.service';
import { AuthService } from '@core';
import { MediaModalComponent } from './media-modal/media-modal.component';
import { LoadingSpinnerComponent } from "@shared/loading-spinner/loading-spinner.component";

@Component({
  selector: 'app-add-service',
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
    MatTabsModule,
    QuillEditorComponent,
    LoadingSpinnerComponent
],
  templateUrl: './add-service.component.html',
  styleUrls: ['./add-service.component.scss']
})
export class AddServiceComponent implements AfterViewInit {

  private dialog = inject(MtxDialog);
  private readonly sanitizer = inject(DomSanitizer);
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  productImages: any[] = [];
  coverImage: string | null = null;
  private readonly productService= inject(ProductService);
  private readonly inventoryService= inject(InventoryService);
  private readonly businessContext = inject(BusinessContextService);

  service: any;
  itemId: string | null = null;
  private readonly toastService = inject(ToastrService);
  private fb = inject(FormBuilder);
  imageChangedEvent: Event | null = null;
  croppedImage = '';
  units : any[] = [];
  itemCategories : any[] = [];
  serviceForm!: FormGroup<any>;
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  // @Inject(MAT_DIALOG_DATA) public data: any;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);
  public path: string = environment.uploadUrl;
  finalPrice: number | null = null;
  businessId: number = 0;
  isUploading = false;
  businessSub!: Subscription;
onAddMedia: any;
  constructor() {

      const service = history.state.service;

      // Check if the product is available in the state
      if (service) {
        console.log('Editing product with data:', service);
        this.setExistingImage(this.path + service.coverImage);
      this.setExistingImages(this.path + service.productImages);

        this.service = service;  // Assign the passed product data
        this.createForm();  // Pass the product to pre-fill the form
      } else {
        console.log('Creating a new product');
        this.createForm();  // Empty form for creating a new product
      }
      this.createForm();
    }

    createForm(): void {
      if (this.service) {
        this.serviceForm = this.fb.group({
        itemId:[this.service.itemId],
        itemTypeId:[this.service.itemTypeId || '', Validators.required],
        itemName: [this.service.itemName || '', Validators.required],
        description: [this.service.description],
        itemCategoryId: [this.service.itemCategoryId || '', Validators.required],
        barcode: [this.service.barcode || ''],
        hsnCode: [this.service.hsnCode || ''],
        unitName:[this.service.unitName || ''],
        unitSize:[this.service.unitSize || ''],
        sku: [this.service.sku || ''],
        discount: [this.service.discount || ''],
        discountType: [this.service.discountType || ''],
        mrp: [this.service.mrp || '', Validators.required],
        businessId: [this.service.businessId || ''],
        // coverImage: [this.service.coverImage || ''],
        // productImages: [this.service.productImages || ''],
        termsCondition:[this.service.termsCondition || ''],
        feature:[this.service.feature || '']
        });
      } else {
        // Initialize form for adding a new vendor (empty fields)
        this.serviceForm = this.fb.group({
          itemTypeId: ['', Validators.required],
          itemName: ['', Validators.required],
          description: [''],
          mrp: ['', Validators.required],
          discount: [''],
          sku: [''],
          hsnCode: [''],
          unitName:[''],
          unitSize:[''],
          discountType: [''],
          itemCategoryId:['', Validators.required],
          // coverImage: [null],  // For cover image
          // productImages: [null],  // For multiple images
          termsCondition:[''],
          feature:[''],
          businessId: ['']
        });
      }
        // Recalculate the price when the form values change
        this.serviceForm.valueChanges.subscribe(() => this.calculateFinalPrice());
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
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0; // Ensure businessId is set

      this.serviceForm.patchValue({ businessId: this.businessId });

      this.loadItemCategories();
      this.loadUnits();
    });
  }


  calculateFinalPrice() {
    const mrp = parseFloat(this.serviceForm.get('mrp')?.value);
    const discount = parseFloat(this.serviceForm.get('discount')?.value);
    const discountType = this.serviceForm.get('discountType')?.value;

    if (mrp && !isNaN(discount)) {
      if (discountType === 'Percentage') {
        this.finalPrice = mrp - (mrp * discount / 100);
      } else if (discountType === 'Flat') {
        this.finalPrice = mrp - discount;
      }
    } else {
      this.finalPrice = mrp;
    }
  }

  loadItemCategories(): void {
    let body = {
      businessId: this.businessId
    };
    this.inventoryService.getAllItemCategory(body).subscribe((response: any) => {
      // Filter categories where itemTypeId is 2 or 4
      // eslint-disable-next-line max-len
      this.itemCategories = response.data.filter(item => item.itemTypeId == 2 || item.itemTypeId == 4);
      console.log(this.itemCategories);
    });
  }


  loadUnits(): void {
    this.inventoryService.getAllUnits().subscribe((response: any) => {
      this.units = response.data;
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
        console.log('Cropper result:', cropped);

        // Case 1: Already base64 string
        if (typeof cropped === 'string') {
          this.setPreview(cropped);
        }
        // Case 2: File/Blob → use FileReader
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
        // ❌ Closed without cropping
        this.isUploading = false;
      }
    });
  }
}

private setPreview(image: string) {
  const uploadBox = this.el.nativeElement.querySelector('.upload-box');
  this.renderer.setStyle(uploadBox, 'background-image', `url(${image})`);

  this.coverImage = image;
  this.serviceForm.get('coverImage')?.setValue(image);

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
 removeImage(index: number) {
    this.productImages.splice(index, 1);
  }
  // setExistingImages(imagePaths: string) {
  //   if (imagePaths) {
  //     this.productImages = imagePaths.split(','); // Parse the comma-separated string into an array
  //     setTimeout(() => {
  //       // Set the first image as a preview (if desired)
  //       const uploadBox = this.el.nativeElement.querySelector('.upload-img-thumbnail');
  //       if (uploadBox) {
  //         this.renderer.setStyle(uploadBox, 'background-image', `url(${this.productImages[0]})`);
  //       }
  //     }, 0);
  //   }
  // }
    setExistingImages(imagePaths: string) {
      if (imagePaths) {
        const paths = imagePaths.split(',');
        this.productImages = paths.map(path => this.getImageUrl(path));  // ✅ Convert to full URLs
        setTimeout(() => {
        // Set the first image as a preview (if desired)
         const uploadBox = this.el.nativeElement.querySelector('.upload-img-thumbnail');
          if (uploadBox) {
            this.renderer.setStyle(uploadBox, 'background-image', `url(${this.productImages[0]})`);
            }
        }, 0);
      }
    }

  getImageUrl(relativePath: string): string {
    const baseUrl = this.path; // Ensure this points to your server's static file directory
    return relativePath.startsWith('http') ? relativePath : baseUrl + relativePath;
  }


  openFileChooser() {
    this.fileInput.nativeElement.click();
  }

  // onFileSelected(event: any) {
  //   const input = event.target as HTMLInputElement;
  //   // const file = event.target.files[0];
  //   if (input.files && input.files.length > 0) {
  //         const file = input.files[0];
  //   if (file) {
  //     const dialog = this.dialog.originalOpen(CropperComponent, {
  //       data: { event:event, cropRatio: 1 },
  //     });
  //     dialog.afterClosed().subscribe((result:any) => {
  //       if (result) {
  //         console.log(result);
  //         const reader = new FileReader();
  //         reader.onload = (e: any) => {
  //           // Create Object URL
  //           const result = e.target?.result as string;
  //           this.productImages.push(result);  // Add the selected image to the array

  //           // const uploadBox = this.el.nativeElement.querySelector('.upload-box');
  //           // this.renderer.setStyle(uploadBox, 'background-image', `url(${result})`);
  //           // this.serviceImages =result;

  //         };

  //         reader.readAsDataURL(result);
  //       }
  //     });

  //   }
  // }
  // }

  onFileSelected(event: any) {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      const file = input.files[0];

      const dialog = this.dialog.originalOpen(CropperComponent, {
        data: { event: event, cropRatio: 1 },
      });

      dialog.afterClosed().subscribe((croppedImage: File) => {
        if (croppedImage) {
          const reader = new FileReader();
          reader.onload = (e: any) => {
            // const base64String = e.target?.result as string;
            // this.productImages.push(base64String);  // Add base64 image to the array
            // this.productForm.get('productImages')?.setValue(this.productImages);  // Update form
              const base64String = e.target.result as string;
              this.productImages.push(base64String);  // ✅ Push instead of replace
              this.serviceForm.get('productImages')?.setValue(this.productImages);

          };
          reader.readAsDataURL(croppedImage);
        }
      });
    }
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



  addService(): void {
    this.serviceForm.markAllAsTouched();
    if (this.serviceForm.valid) {
      const formData = new FormData();

      // Append all form data (other service details)
      for (const key in this.serviceForm.value) {
        if (Object.prototype.hasOwnProperty.call(this.serviceForm.value, key)) {
          formData.append(key, this.serviceForm.value[key]);
        }
      }



      // // Convert and append the cover image (base64 to Blob)
      // if (this.coverImage) {
      //   const coverImageBlob = this.base64ToBlob(this.coverImage);
      //   formData.append('coverImage', coverImageBlob, 'cover_image.jpg'); // Append as binary data
      // }

      // // Convert and append additional images (base64 to Blob)
      // this.productImages.forEach((productImages, index) => {
      //   const imageBlob = this.base64ToBlob(productImages);
      //   formData.append('images', imageBlob, `service_image_${index}.jpg`); // Append each image as binary data
      // });
        // Append cover image in base64 (directly, no Blob conversion)
       if (this.coverImage) {
        formData.append('coverImage', this.coverImage);  // Append base64 string directly
      }    if (this.productImages && this.productImages.length > 0) {
        this.productImages.forEach((image, index) => {
          formData.append(`productImages[${index}]`, image);
        });
      }

      // Check if serviceId exists to decide whether to update or add
      if (this.serviceForm.value.itemId) {
        // Update existing service
        this.serviceForm.value.businessId = this.businessId;
        this.productService.updateProduct(formData).subscribe((res) => {
          if (res.status) {
            this.toastService.success('Service updated successfully');
            this.router.navigate(['/service/service-list']);

          } else {
            this.toastService.error('Service not updated');
          }
        });
      } else {
       // Add new service
        this.serviceForm.value.businessId = this.businessId;
        this.productService.addProduct(formData).subscribe((res) => {
          if (res.status) {
            this.toastService.success('Service added successfully');

            const itemTypeId = this.serviceForm.value.itemTypeId;

            if (itemTypeId == '2') {
              this.router.navigate(['/service/service-list']);
            } else if (itemTypeId == '4') {
              this.router.navigate(['/service/solution-list']);
            }
          } else {
            this.toastService.error('Service not added');
          }
        });

      }
    } else {
      console.log('Form is invalid');
    }
  }


  addCategory() {
    // Navigate to the add-category page with returnUrl parameter
    this.router.navigate(['/service/add-service-category'], {
      queryParams: { returnUrl: '/service/add-service' } // Pass returnUrl as query parameter
    });
  }

  openMediaPopup() {
    const dialogRef = this.dialog.originalOpen(MediaModalComponent, {
      width: '900px',
      height: '700px',
       maxWidth: '60vw',
      panelClass: 'custom-modal',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(selectedMedia => {
      if (selectedMedia) {
        console.log('Selected Media:', selectedMedia);
        // here push to productImages or handle solution_images save
      }
    });
  }

  
}
