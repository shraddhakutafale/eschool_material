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
import { LinkService } from '../link.service';
import { AddCustomerDialogComponent } from 'app/routes/customer/add-customer-dialog/add-customer-dialog.component';
import { AddCategoryDialogComponent } from '../add-category-dialog/add-category-dialog.component';

@Component({
  selector: 'app-add-link',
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
  templateUrl: './add-link.component.html',
  styleUrls: ['./add-link.component.scss']
})
export class AddLinkComponent implements AfterViewInit {

  private dialog = inject(MtxDialog);
  private readonly sanitizer = inject(DomSanitizer);
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  linkImages: any[] = [];
  profilePic: string | null = null;
  private readonly linkService= inject(LinkService);
  private readonly inventoryService= inject(InventoryService);
  link: any = {};
  itemId: string | null = null;
  private readonly toastService = inject(ToastrService);
  private fb = inject(FormBuilder);
  imageChangedEvent: Event | null = null;
  croppedImage = '';
  units : any[] = [];
  itemCategories : any[] = [];
  linkForm: FormGroup<any>;
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  @Inject(MAT_DIALOG_DATA) public data: any;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  public path: string = environment.uploadUrl;




  constructor() {
        this.linkForm = this.fb.group({
        linkId: [''],
        categoryName: ['', [Validators.required]],
        labelName: ['', [Validators.required]],
        link: ['', [Validators.required]],
        profilePic: [null],

        });

    const link = history.state.link;

      // Check if the link is available in the state
      if (link) {
        console.log('Editing link with data:', link);
        this.setExistingImage(this.path + link.profilePic);
        this.link = link;  // Assign the passed link data
        this.createForm(link);  // Pass the link to pre-fill the form
      } else {
        console.log('Creating a new link');
        this.createForm();  // Empty form for creating a new link
      }


    }

    createForm(link: any = {}): void {
      this.linkForm = this.fb.group({
        linkId: [link.linkId],
        categoryName: [link.categoryName, [Validators.required]],
        labelName: [link.labelName, [Validators.required]],
        link: [link.link, [Validators.required]],
        profilePic: [link.profilePic],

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
            this.linkImages.push(result);  // Add the selected image to the array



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

onAddCategory(): void {
   const dialogRef = this.dialog.originalOpen(AddCategoryDialogComponent, {
              width: '800px',
              data: {},
            });

dialogRef.afterClosed().subscribe((result) => {
  if (result?.categoryName) {
    const newCategory = {
      categoryName: this.itemCategories.length + 1,
      itemCategoryName: result.categoryName
    };

    this.itemCategories.push(newCategory);
    this.linkForm.get('categoryName')?.setValue(newCategory.categoryName);
  }
});
}

onDeleteCategory(): void {
const selectedId = this.linkForm.get('categoryName')?.value;
this.itemCategories = this.itemCategories.filter(c => c.categoryName !== selectedId);
this.linkForm.get('categoryName')?.reset();
}

addLink(): void {
  this.linkForm.markAllAsTouched();
  if (this.linkForm.valid) {
    const formData = new FormData();

    // Append all form data (replace empty values with '-')
    for (const key in this.linkForm.value) {
      if (Object.prototype.hasOwnProperty.call(this.linkForm.value, key)) {
        const value = this.linkForm.value[key] ? this.linkForm.value[key] : '-';
        formData.append(key, value);
      }
    }
    formData.append('itemTypeId', '2');

    // Convert and append the profile image (base64 to Blob)
    if (this.profilePic) {
      const profilePicBlob = this.base64ToBlob(this.profilePic);
      formData.append('profilePic', profilePicBlob, 'cover_image.jpg'); // Append as binary data
    }

    // Convert and append additional images (base64 to Blob)
    this.linkImages.forEach((linkImage, index) => {
      const imageBlob = this.base64ToBlob(linkImage);
      formData.append('images', imageBlob, `link_image_${index}.jpg`);
    });

    // Check if linkId exists to decide whether to update or add
    if (this.linkForm.value.linkId) {
      // Update existing link
      this.linkService.updateLink(formData).subscribe((res) => {
        if (res.status) {
          this.toastService.success('Link updated successfully');
          this.router.navigate(['/link/link-list']); // Redirect after success
        } else {
          this.toastService.error('Link not updated');
        }
      });
    } else {
      // Add new link
      this.linkService.addLink(formData).subscribe((res) => {
        if (res.status) {
          this.toastService.success('Link added successfully');
          this.router.navigate(['/link/link-list']); // Redirect after success
        } else {
          this.toastService.error('Link not added');
        }
      });
    }
  } else {
    console.log('Form is invalid');
  }
}


}
