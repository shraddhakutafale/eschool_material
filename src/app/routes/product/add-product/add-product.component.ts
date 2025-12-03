import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  Renderer2,
  AfterViewInit,
  inject,
  ViewChild,
  Inject,
  TemplateRef,
} from '@angular/core';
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
import { MtxDialog, MtxDialogData, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { CropperComponent } from '@shared';
import { AddItemCategoryComponent } from 'app/routes/inventory/add-item-category/add-item-category.component';
import { ProductService } from '../product.service';
import { ToastrService } from 'ngx-toastr';
import { InventoryService } from 'app/routes/inventory/inventory.service';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '@env/environment';
import { MatTabsModule } from '@angular/material/tabs';
import { AddPriceComponent } from '../add-price/add-price.component';
import { QuillEditorComponent } from '@shared/components/quill-editor/quill-editor.component';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';
import { LoadingSpinnerComponent } from '@shared/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-add-product',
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
  templateUrl: './add-product.component.html',
  styleUrls: ['./add-product.component.scss'],
})
export class AddProductComponent implements AfterViewInit {
  private dialog = inject(MtxDialog);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly productService = inject(ProductService);
  private readonly inventoryService = inject(InventoryService);
  private readonly businessContext = inject(BusinessContextService);

  private readonly toastService = inject(ToastrService);
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  @Inject(MAT_DIALOG_DATA) public data: any;
  productImages: string[] = [];
  coverImage: string | null = null;
  product: any;
  itemId: string | null = null;
  private fb = inject(FormBuilder);
  imageChangedEvent: Event | null = null;
  croppedImage = '';
  units: any[] = [];
  itemCategories: any[] = [];
  productList: any[] = [];
  productForm!: FormGroup<any>;
  public path: string = environment.uploadUrl;
  finalPrice: number | null = null;
  businessId: number = 0;
  businessSub!: Subscription;
  availableTags: string[] = [];
   isUploading = false; 

removedImages: string[] = [];

list: any[] = [];
  isLoading = true;
 
  totalRecords = 0;
  pageSize = 10;
  page = 0;
  sortField = 'itemTypeId';
  sortOrder = 'desc';
  searchTerm = '';
  filter: any = {};


 constructor() {
  const product = history.state.product;
  this.product = product;

  this.createForm(); // create form first

  if (product) {
    // Now productForm exists, safe to patch
    this.setExistingImage(this.path + product.coverImage);
    this.setExistingImages(this.path + product.productImages);
  } 
}

tagForm = this.fb.group({
    name: ['', Validators.required],
  });
createForm(): void {
  let tags: string[] = [];

  if (this.product) {
    // ✅ Initialize form with product data
    this.productForm = this.fb.group({
      itemId: [this.product.itemId],
      itemName: [this.product.itemName || '', Validators.required],
      description: [this.product.description || ''],
      itemCategoryId: [this.product.itemCategoryId || ''],
      barcode: [this.product.barcode || ''],
      usageType: [this.product.usageType || 'Consumable'],
      sku: [this.product.sku || '', Validators.required],
      ownProduct: [this.product.ownProduct || 'Purches'],
      hsnCode: [this.product.hsnCode || ''],
      discount: [this.product.discount || ''],
      discountType: [this.product.discountType || ''],
      mrp: [this.product.mrp || '', Validators.required],
      finalPrice: [this.product.finalPrice || ''],
      minStockLevel: [this.product.minStockLevel || ''],
      unitSize: [this.product.unitSize || ''],
      unitName: [this.product.unitName || ''],
      tags: [[]], // init empty
      termsCondition: [this.product.termsCondition || ''],
      feature: [this.product.feature || ''],
      businessId: [this.product.businessId || this.businessId],
    });

    // ✅ After creating form, process tags
    tags = Array.isArray(this.product.tags)
      ? this.product.tags
      : this.product.tags?.split(',') || [];
    this.productForm.patchValue({ tags });

  } else {
    // ✅ Initialize empty form
    this.productForm = this.fb.group({
      itemName: ['', Validators.required],
      description: [''],
      barcode: [''],
      sku: ['', Validators.required],
      ownProduct: ['Purches'],
      usageType: ['Consumable'],
      hsnCode: [''],
      mrp: ['', Validators.required],
      discount: [''],
      discountType: [''],
      finalPrice: [''],
      minStockLevel: [''],
      unitName: [''],
      unitSize: [''],
      itemCategoryId: [''],
      tags: [[]],
      termsCondition: [''],
      feature: [''],
      businessId: [this.businessId],
    });
  }

  // ✅ Always subscribe after form is created
  this.productForm.valueChanges.subscribe(() => this.calculateFinalPrice());
}



  ngOnInit(): void {
    this.authService.user().subscribe(user => {
      this.businessId = user?.businessId || 0;

      // If editing an existing product, pre-fill the businessId
      if (this.productForm && !this.productForm.get('businessId')?.value) {
        this.productForm.patchValue({ businessId: this.businessId });
      }
      this.loadTags();
      console.log('Loaded businessId:', this.businessId);
    });
     this.loadProductList();
  }


  loadProductList() {
    this.isLoading = true;
    const params = {
      page: this.page + 1,      // API expects 1-based index
      perPage: this.pageSize,
      sortField: this.sortField,
      sortOrder: this.sortOrder,
      search: this.searchTerm,
      filter: this.filter,
      itemTypeId: 3,            // Filter by itemTypeId = 3
      businessId: Number(this.businessId) || 0
    };

    this.productService.getAllProductPaging(params).subscribe(
      (res: any) => {
        if (res && res.data) {
          this.list = res.data.filter((p: any) => Number(p.itemTypeId) === 3);
        } else {
          this.list = [];
        }

        if (res?.pagination) {
          this.totalRecords = res.pagination.totalItems ?? 0;
          this.page = (res.pagination.currentPage ?? 1) - 1;
          this.pageSize = res.pagination.perPage ?? this.pageSize;
        }

        this.isLoading = false;
      },
      (error: any) => {
        console.error('Error fetching products:', error);
        this.isLoading = false;
      }
    );
  }

  openAddTagDialog(template: TemplateRef<any>) {
    this.tagForm.reset();
    this.dialog.originalOpen(template, { width: '420px', disableClose: true });
  }

  // Save new tag
 
  // On Save product
 addProduct(): void {
  this.productForm.markAllAsTouched();
  if (!this.productForm.valid) return;

  this.isLoading = true; // 🔄 Start loader

  // ensure businessId is set
  this.productForm.patchValue({ businessId: this.businessId });

  const formData = new FormData();

  Object.entries(this.productForm.value).forEach(([key, val]) => {
    if (key === 'tags') {
      formData.append('tags', JSON.stringify(val || [])); // send JSON array of names
    } else if (val !== null && val !== undefined) {
      formData.append(key, String(val));
    }
  });

  formData.append('itemTypeId', '3');
  formData.append('finalPrice', this.finalPrice?.toString() || '');

  // If coverImage is base64 string (your backend currently expects base64)
  if (this.coverImage) {
    formData.append('coverImage', this.coverImage);
  }

  // If productImages are base64 strings or File objects
  if (this.productImages?.length) {
    this.productImages.forEach((img, i) => formData.append(`productImages[${i}]`, img));
  }

  this.productService.addProduct(formData).subscribe({
    next: (res) => {
      this.isLoading = false; // ⏹ Stop loader
      if (res.status) {
        this.toastService.success('Product added successfully');
        this.router.navigate(['/product/product-list']);
      } else {
        this.toastService.error('Product not added');
      }
    },
    error: () => {
      this.isLoading = false; // ⏹ Stop loader on error
      this.toastService.error('Something went wrong. Please try again.');
    }
  });
}


loadTags() {
  if (!this.businessId) return;
  this.productService.getTags(this.businessId, 3).subscribe(res => {
    if (res.status) {
      // keep availableTags as array of names for your mat-select
      this.availableTags = (res.data || []).map((t: any) => t.name);
    }
  }, err => {
    console.error('Failed to load tags', err);
  });
}



saveTag(dialogRef: any) {
  const tag = (this.tagForm.value.name || '').trim();
  if (!tag) return;

  const payload = { name: tag, businessId: this.businessId, itemTypeId: 3 };

  this.productService.createTag(payload).subscribe((res: any) => {
    if (res.status) {
      const tagName = res.data?.name ?? tag;
      if (!this.availableTags.includes(tagName)) {
        this.availableTags = [tagName, ...this.availableTags];
      }
      const current = this.productForm.get('tags')?.value || [];
      this.productForm.patchValue({ tags: [...current, tagName] });

      this.toastService.success('Tag added');
      dialogRef.close();
    } else {
      this.toastService.error(res.message || 'Could not save tag');
    }
  }, err => {
    this.toastService.error('Server error while adding tag');
    console.error(err);
  });
}


onFileSelected(event: Event) {
  const input = event.target as HTMLInputElement;
  if (!input.files) return;

  Array.from(input.files).forEach(file => {
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const base64 = e.target.result as string;
      this.productImages.push(base64);
      this.productForm.patchValue({ productImages: this.productImages });
    };
    reader.readAsDataURL(file);
  });

  // Reset file input so same file can be selected again
  input.value = '';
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
    this.loadItemCategories();
    this.loadUnits();
  }

  calculateFinalPrice() {
    const mrp = parseFloat(this.productForm.get('mrp')?.value);
    const discount = parseFloat(this.productForm.get('discount')?.value);
    const discountType = this.productForm.get('discountType')?.value;

    if (mrp && !isNaN(discount)) {
      if (discountType === 'Percentage') {
        this.finalPrice = mrp - (mrp * discount) / 100;
      } else if (discountType === 'Flat') {
        this.finalPrice = mrp - discount;
      }
    } else {
      this.finalPrice = mrp;
    }
  }

  loadItemCategories(): void {
    let body = {
      businessId: this.businessId,
    }
    this.inventoryService.getAllItemCategory(body).subscribe((response: any) => {
      // Filter categories where itemTypeId is 3
      this.itemCategories = response.data.filter(item => item.itemTypeId == 3);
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
      data: { event, cropRatio: 1 },
    });

    dialog.afterClosed().subscribe((result: any) => {
      if (result) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          const fileResult = e.target?.result as string;

          // ✅ Apply preview to upload box
          const uploadBox = this.el.nativeElement.querySelector('.upload-box');
          this.renderer.setStyle(uploadBox, 'background-image', `url(${fileResult})`);

          this.coverImage = fileResult;
          this.productForm.get('coverImage')?.setValue(fileResult);

          this.isUploading = false; 
        };

        reader.readAsDataURL(result);
      } else {
        this.isUploading = false; 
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

  // setExistingImages(imagePaths: string) {
  //   if (imagePaths) {
  //     const paths = imagePaths.split(',');
  //     this.productImages = paths.map(path => this.getImageUrl(path)); // ✅ Convert to full URLs
  //     setTimeout(() => {
  //       // Set the first image as a preview (if desired)
  //       const uploadBox = this.el.nativeElement.querySelector('.upload-img-thumbnail');
  //       if (uploadBox) {
  //         this.renderer.setStyle(uploadBox, 'background-image', `url(${this.productImages[0]})`);
  //       }
  //     }, 0);
  //   }
  // }
removeImage(index: number) {
  const removed = this.productImages[index];
  if (!removed) return;

  // If existing image from server
  if (!removed.startsWith('data:')) {
    const relativePath = removed.replace(environment.uploadUrl, '');
    if (!this.removedImages.includes(relativePath)) {
      this.removedImages.push(relativePath);
    }
  }

  // Remove from UI
  this.productImages.splice(index, 1);
  this.toastService.success('Image removed successfully');
}

// Load existing images when editing
// setExistingImages(imagePaths: string) {
//   if (!imagePaths) return;
//   const paths = imagePaths.split(',').filter(p => p);
//   this.productImages = paths.map(p => this.getImageUrl(p.trim()));
//   this.productForm.patchValue({ productImages: this.productImages });
// }


// Convert relative path to full URL
getImageUrl(relativePath: string): string {
  return relativePath.startsWith('http') ? relativePath : this.path + relativePath;
}


setExistingImages(imagePaths: string) {
  if (!imagePaths) return;

  // Split comma-separated string
  const paths = imagePaths.split(',').map(p => p.trim()).filter(Boolean);

  // Convert to full URL
  this.productImages = paths.map(this.getImageUrl.bind(this));

  // Patch form
  this.productForm.patchValue({ productImages: this.productImages });
}


 openFileChooser() {
  this.fileInput.nativeElement.click();
}
//  onFileSelected(event: any) {
//   const file = event.target.files[0];
//   if (!file) return;

//   const dialog = this.dialog.originalOpen(CropperComponent, { data: { event, cropRatio: 1 } });
//   dialog.afterClosed().subscribe((croppedFile: File) => {
//     if (!croppedFile) return;

//     const reader = new FileReader();
//     reader.onload = (e: any) => {
//       const base64String = e.target.result as string;
//       this.productImages.push(base64String); // ✅ Add to array
//       // patch to form control
//       this.productForm.patchValue({ productImages: this.productImages });
//     };
//     reader.readAsDataURL(croppedFile);
//   });
// }


  

  // addProduct(): void {
  //   this.productForm.markAllAsTouched();

  //   if (this.productForm.valid) {
  //     const formData = new FormData();

  //     // Append all form data (other product details)
  //     for (const key in this.productForm.value) {
  //       if (this.productForm.value.hasOwnProperty(key)) {
  //         formData.append(key, this.productForm.value[key]);
  //       }
  //     }

  //     // Append additional product-specific details
  //     formData.append('itemTypeId', '3');
  //     formData.append('finalPrice', this.finalPrice?.toString());

  //     // Append cover image in base64 (directly, no Blob conversion)
  //     if (this.coverImage) {
  //       formData.append('coverImage', this.coverImage); // Append base64 string directly
  //     }
  //     if (this.productImages && this.productImages.length > 0) {
  //       this.productImages.forEach((image, index) => {
  //         formData.append(`productImages[${index}]`, image);
  //       });
  //     }

  //     // Check if productId exists to decide whether to update or add
  //     if (this.productForm.value.itemId) {
  //       // Update existing product
  //       this.productForm.value.businessId = this.businessId;
  //       this.productService.updateProduct(formData).subscribe(res => {
  //         if (res.status) {
  //           this.toastService.success('Product updated successfully');
  //           this.router.navigate(['/product/product-list']);
  //         } else {
  //           this.toastService.error('Product not updated');
  //         }
  //       });
  //     } else {
  //       // Add new product
  //       this.productForm.value.businessId = this.businessId;
  //       this.productService.addProduct(formData).subscribe(res => {
  //         if (res.status) {
  //           this.toastService.success('Product added successfully');
  //           this.router.navigate(['/product/product-list']);
  //         } else {
  //           this.toastService.error('Product not added');
  //         }
  //       });
  //     }
  //   } else {
  //     console.log('Form is invalid');
  //   }
  // }

  addCategory() {
    // Navigate to the add-category page with returnUrl parameter
    this.router.navigate(['/product/add-category'], {
      queryParams: { returnUrl: '/product/add-product' }, // Pass returnUrl as query parameter
    });
  }

  addPrice() {
    const dialogRef = this.dialog.originalOpen(AddPriceComponent, {
      width: '800px',
      data: {},
    });

    dialogRef.afterClosed().subscribe(() => {});
  }

  
saveProduct(): void {
  this.productForm.markAllAsTouched();
  if (!this.productForm.valid) return;

  this.isLoading = true; // 🔄 Start loader

  const formData = new FormData();
  Object.entries(this.productForm.value).forEach(([key, val]) => {
    if (key === 'tags') {
      formData.append('tags', JSON.stringify(val || []));
    } else if (key !== 'productImages' && val !== null && val !== undefined) {
      formData.append(key, String(val));
    }
  });

  // Cover image
  if (this.coverImage) formData.append('coverImage', this.coverImage);

  // Product images
  this.productImages.forEach((img, i) => {
    if (img.startsWith('data:')) {
      formData.append(`productImages[${i}]`, img);
    } else {
      formData.append(`existingImages[${i}]`, img.replace(environment.uploadUrl, ''));
    }
  });

  // Pass removed images for backend deletion
  if (this.removedImages.length > 0) {
    formData.append('removedImages', JSON.stringify(this.removedImages));
  }

  formData.append('itemTypeId', '3');
  formData.append('finalPrice', this.finalPrice?.toString() || '');

  const save$ = this.productForm.value.itemId
    ? this.productService.updateProduct(formData)
    : this.productService.addProduct(formData);

  save$.subscribe({
    next: (res) => {
      this.isLoading = false; // ⏹ Stop loader
      if (res.status) {
        this.toastService.success(
          this.productForm.value.itemId ? 'Product updated successfully' : 'Product added successfully'
        );
        this.router.navigate(['/product/product-list']);
      } else {
        this.toastService.error(res.message || 'Operation failed');
      }
    },
    error: () => {
      this.isLoading = false; // ⏹ Stop loader
      this.toastService.error('Something went wrong. Please try again.');
    }
  });
}







}
