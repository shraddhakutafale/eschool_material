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
import { environment } from '@env/environment';
import { ToastrService } from 'ngx-toastr';
import { InventoryService } from 'app/routes/inventory/inventory.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { OfferService } from '../offer.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';


@Component({
  selector: 'app-add-discount-offer',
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
        MatCheckboxModule,

  ],
  templateUrl: './add-discount-offer.component.html',
  styleUrls: ['./add-discount-offer.component.scss']
})
export class AddDiscountOfferComponent implements AfterViewInit {

  private dialog = inject(MtxDialog);
  private readonly sanitizer = inject(DomSanitizer);
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  offerImages: any[] = [];
  profilePic: string | null = null;
  private readonly offerService= inject(OfferService);
  
  offer: any = {};
  itemId: string | null = null;
  private readonly toastService = inject(ToastrService);
  private fb = inject(FormBuilder);
  imageChangedEvent: Event | null = null;
  croppedImage = '';
  units : any[] = [];
  itemCategories : any[] = [];
  offerForm: FormGroup<any>;
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  @Inject(MAT_DIALOG_DATA) public data: any;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
      private readonly authService = inject(AuthService);
      categories: any[] = [];   // will be loaded from API
products: any[] = [];     // will be loaded from API
allCategoryOptions: any[] = []; 
  
  public path: string = environment.uploadUrl;
  allCategoryLabel = 'All Categories';
  allCategoryPlaceholder = 'Select Category';
businessId: number = 0;
  businessSub!: Subscription;

  constructor() {
        this.offerForm = this.fb.group({
      offerId: [''],
      offerCode: ['', [Validators.required]],
      offerName: ['', [Validators.required]],
      discountType: [''],
      selectOffer: [''],
      allCategory: [''],
      allItem: [''],
      discountValue: [''],
      startDate: [''],
      endDate: [''],
      description: [''],
      profilePic: [null],

        });

    const offer = history.state.offer;

      // Check if the offer is available in the state
      if (offer) {
        console.log('Editing offer with data:', offer);
        this.setExistingImage(this.path + offer.profilePic);
        this.offer = offer;  // Assign the passed offer data
        this.createForm(offer);  // Pass the offer to pre-fill the form
      } else {
        console.log('Creating a new offer');
        this.createForm();  // Empty form for creating a new offer
      }


    }

     ngOnInit(): void {
    this.authService.user().subscribe((user: any) => {
      if (user && user.businessId) {
        this.businessId = user.businessId;
        this.offerForm.patchValue({ businessId: this.businessId });
      }
      
      this.loadCategories();
      this.loadProductList();
    });
  }

    createForm(offer: any = {}): void {
  this.offerForm = this.fb.group({
    offerId: [offer.offerId || ''],
    offerName: [offer.offerName || ''],
    offerCode: [offer.offerCode || ''],
    discountType: [offer.discountType || ''],
    selectOffer: [offer.selectOffer || ''],

    // 👇 FIX: convert comma-separated IDs to array for mat-select
    allCategory: [offer.allCategory ? offer.allCategory.split(',') : []],
    allItem: [offer.allItems ? offer.allItems.split(',') : []],

    discountValue: [offer.discountValue || ''],
    startDate: [offer.startDate || ''],
    endDate: [offer.endDate || ''],
    description: [offer.description || ''],
    profilePic: [offer.profilePic || null],
  });
}



 onOfferValueChange(value: string) {
  if (value === 'items') {
    this.allCategoryLabel = 'Items';
    this.allCategoryPlaceholder = 'Select Items';
    this.loadProductList();
  } else {
    this.allCategoryLabel = 'Categories';
    this.allCategoryPlaceholder = 'Select Categories';
    this.loadCategories();
  }
  this.offerForm.patchValue({ allCategory: [] }); // clear selection when switching
}





loadCategories() {
  this.offerService.getAllItemCategory({ businessId: this.businessId }).subscribe(res => {
    this.allCategoryOptions = res.data.map((c: any) => ({
      id: `Category-${c.itemCategoryId}`,  // 👈 prefix
      name: c.itemCategoryName
    }));
  });
}

loadProductList() {
  if (!this.businessId) return; // avoid firing before auth arrives

  const params = {
    page: 1,
    perPage: 100,
    sortField: 'itemName',   // use a real column your API knows
    sortOrder: 'asc',
    search: '',
    filter: {},              // or null if your API expects null
    itemTypeId: 3,           // you filtered by this before
    businessId: Number(this.businessId)
  };

  this.offerService.getAllProductPaging(params).subscribe({
    next: (res: any) => {
      const data = Array.isArray(res?.data) ? res.data : [];
      this.products = data.filter((p: any) => Number(p.itemTypeId) === 3);

      // map for the dropdown; these are the actual options displayed
      this.allCategoryOptions = this.products.map((p: any) => ({
        id: `product-${p.itemId}`,   // prefix avoids ID collisions
        name: p.itemName
      }));
    },
    error: (err) => {
      console.error('getAllProductPaging failed:', err);
    }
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
      dialog.afterClosed().subscribe((result:any) => {
        if (result) {
          console.log(result);
          const reader = new FileReader();
          reader.onload = (e: any) => {
            // Create Object URL
            const result = e.target?.result as string;
            console.log('FileReader Result:', result);

            const uploadBox = this.el.nativeElement.querySelector('.upload-box');
            this.renderer.setStyle(uploadBox, 'background-image', `url(${result})`);
            this.profilePic =result;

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
    // const file = event.target.files[0];
    if (input.files && input.files.length > 0) {
          const file = input.files[0];
    if (file) {
      const dialog = this.dialog.originalOpen(CropperComponent, {
        data: event,
      });
      dialog.afterClosed().subscribe((result:any) => {
        if (result) {
          console.log(result);
          const reader = new FileReader();
          reader.onload = (e: any) => {
            // Create Object URL
            const result = e.target?.result as string;
            this.offerImages.push(result);  // Add the selected image to the array



          };

          reader.readAsDataURL(result);
        }
      });

    }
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


addOffer(): void {
    this.offerForm.markAllAsTouched();
    if (!this.offerForm.valid) {
      console.log('Form is invalid');
      return;
    }

    const formData = new FormData();

    // Append all simple values
    for (const key in this.offerForm.value) {
      if (Object.prototype.hasOwnProperty.call(this.offerForm.value, key)) {
        const value = this.offerForm.value[key] ? this.offerForm.value[key] : '-';
        formData.append(key, value);
      }
    }

    // ✅ Append businessId
    formData.append('businessId', (this.businessId || 0).toString());
    formData.append('itemTypeId', '2');

    // ✅ Handle selected categories/items
    const selectedValues = this.offerForm.value.allCategory || [];

    const categoryIds = selectedValues
      .filter((id: string) => id.startsWith('cat-'))
      .map((id: string) => id.replace('cat-', ''));

    const productIds = selectedValues
      .filter((id: string) => id.startsWith('prod-'))
      .map((id: string) => id.replace('prod-', ''));

    formData.append('categoryIds', categoryIds.join(',') || '-');
    formData.append('productIds', productIds.join(',') || '-');

    // ✅ Profile image
    if (this.profilePic) {
      const profilePicBlob = this.base64ToBlob(this.profilePic);
      formData.append('profilePic', profilePicBlob, 'cover_image.jpg');
    }

    // ✅ Additional images
    this.offerImages.forEach((offerImage, index) => {
      const imageBlob = this.base64ToBlob(offerImage);
      formData.append('images', imageBlob, `offer_image_${index}.jpg`);
    });

    // ✅ Add or Update
    if (this.offerForm.value.offerId) {
      this.offerService.updateOffer(formData).subscribe((res) => {
        if (res.status) {
          this.toastService.success('Offer updated successfully');
          this.router.navigate(['/offer/discount-offer-list']);
        } else {
          this.toastService.error('Offer not updated');
        }
      });
    } else {
      this.offerService.addOffer(formData).subscribe((res) => {
        if (res.status) {
          this.toastService.success('Offer added successfully');
          this.router.navigate(['/offer/discount-offer-list']);
        } else {
          this.toastService.error('Offer not added');
        }
      });
    }
  }




}








