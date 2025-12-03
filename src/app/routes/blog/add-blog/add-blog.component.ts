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
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '@env/environment';
import { QuillModule } from 'ngx-quill';
import { QuillEditorComponent } from '@shared/components/quill-editor/quill-editor.component';
import { MatTabsModule } from '@angular/material/tabs';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { CommonModule } from '@angular/common';
import { BlogService } from '../blog.service';
import { AddCategoryBlogComponent } from '../add-category-blog/add-category-blog.component';
import { InventoryService } from 'app/routes/inventory/inventory.service';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';
import { TextEditorComponent } from '@shared/components/text-editor/text-editor.component';
import { AddMediaComponent } from '../add-media/add-media.component';
import { LoadingSpinnerComponent } from "@shared/loading-spinner/loading-spinner.component";




@Component({
  selector: 'app-add-blog',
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
    QuillModule,
    MatTabsModule,
    MatAutocompleteModule,
    TextEditorComponent,
    LoadingSpinnerComponent
],
  templateUrl: './add-blog.component.html',
  styleUrl: './add-blog.component.scss'
})
export class AddBlogComponent implements AfterViewInit {

  private dialog = inject(MtxDialog);
  private readonly sanitizer = inject(DomSanitizer);
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  profilePic: string | null = null;
  private readonly blogService= inject(BlogService);
  blog: any = {};
  blogId: string | null = null;
  private readonly toastService = inject(ToastrService);
  private readonly inventoryService= inject(InventoryService);
  private readonly authService = inject(AuthService);
  @ViewChild('textEditor') textEditor!: TextEditorComponent;
   isUploading = false; 
  private fb = inject(FormBuilder);
  imageChangedEvent: Event | null = null;
  croppedImage = '';
  itemCategories : any[] = [];
  businessId: number = 0;
  businessSub!: Subscription;
  blogForm: FormGroup<any>;
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  @Inject(MAT_DIALOG_DATA) public data: any;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  public path: string = environment.uploadUrl;



  constructor() {
        this.blogForm = this.fb.group({
          blogId: [this.blog.blogId],
          title: ['', [Validators.required]],
          description: [''],
          //  description: [blog.description], 
          categoryName: [''],  // Ensure this is included
          authorName: ['', [Validators.required]],
          profilePic: [null],  // For Profile image
          businessId: [this.blog.businessId]
        });

    const blog = history.state.blog;

      // Check if the staff is available in the state
      if (blog) {
        console.log('Editing blog with data:', blog);
        this.setExistingImage(this.path + blog.profilePic);

        this.blog = blog;  // Assign the passed staff data
        this.createForm(blog);  // Pass the staff to pre-fill the form
      } else {
        console.log('Creating a new blog');
        this.createForm();  // Empty form for creating a new staff
      }
    }

    createForm(blog: any = {}): void {
  this.blogForm = this.fb.group({
    blogId: [blog.blogId],
    title: [blog.title, [Validators.required]],
    description: [blog.description],   // ✅ HTML loaded back
    categoryName: [blog.categoryName],
    authorName: [blog.authorName, [Validators.required]],
    profilePic: [blog.profilePic],
    businessId: [blog.businessId]
  });
}



  ngAfterViewInit(): void {
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
      this.blogForm.patchValue({ businessId: this.businessId });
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
        this.loadItemCategories();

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

        // Case 1: If cropper already returns a base64 string
        if (typeof cropped === 'string') {
          this.setPreview(cropped);
        } 
        // Case 2: If cropper returns File/Blob → convert to base64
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
        // ❌ User closed the cropper → reset uploading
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



onAddCategory(): void {
   const dialogRef = this.dialog.originalOpen(AddCategoryBlogComponent, {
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
    this.blogForm.get('categoryName')?.setValue(newCategory.categoryName);
  }
});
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



 addBlog(): void {
  this.blogForm.markAllAsTouched();

  if (this.blogForm.valid) {
    const formData = new FormData();

    // Append form fields
    for (const key in this.blogForm.value) {
      if (Object.prototype.hasOwnProperty.call(this.blogForm.value, key)) {
        const value = this.blogForm.value[key] ? this.blogForm.value[key] : '-';
        formData.append(key, value);
      }
    }

    // Always send businessId
    formData.set('businessId', String(this.businessId || 0));

    // ✅ Handle ProfilePic properly
    if (this.profilePic) {
      if (this.profilePic.startsWith('data:image')) {
        // New image selected (base64) → convert to Blob
        const profilePicBlob = this.base64ToBlob(this.profilePic);
        formData.append('profilePic', profilePicBlob, 'cover_image.jpg');
        formData.append('description', this.blogForm.value.description || '');
      } else {
        // Existing image (from DB) → keep relative path only
        let relativePath = this.profilePic;
        if (relativePath.startsWith(this.path)) {
          relativePath = relativePath.replace(this.path, '');
        }
        formData.set('profilePic', relativePath);
      }
    }
  this.isUploading = true;
    // ✅ Call Service
    if (this.blogForm.value.blogId) {
      // UPDATE
      this.blogService.updateBlog(formData).subscribe((res) => {
        if (res.status) {
          this.toastService.success('Blog updated');
          this.router.navigate(['/blog/blog-list']);
        } else {
          this.toastService.error('Update failed');
        }
      });
    } else {
      // CREATE
      this.blogService.addBlog(formData).subscribe((res) => {
        if (res.status) {
          this.toastService.success('Blog added');
          this.router.navigate(['/blog/blog-list']);
        } else {
          this.toastService.error('Add failed');
        }
      });
    }
  } else {
    console.log('Form invalid');
  }
}


  loadItemCategories(): void {
    let body = {
      businessId: this.businessId
    };
    this.inventoryService.getAllItemCategory(body).subscribe((response: any) => {
      // Filter categories where itemTypeId is 3
      this.itemCategories = response.data.filter(item => item.itemTypeId == 5);
      console.log(this.itemCategories);
    });
  }

onAddMedia(): void {
  const dialogRef = this.dialog.originalOpen(AddMediaComponent, {
    width: '1600px',   // increased width
    height: '700px',
     maxWidth: '60vw',
    panelClass: 'custom-dialog-container',
    disableClose: false,
    data: {}
  });

  dialogRef.afterClosed().subscribe((result) => {
    if (!result) return;
    console.log('Media selected:', result);

    let mediaUrls: string[] = [];

    if (Array.isArray(result)) {
      mediaUrls = result.map(r => (typeof r === 'string' ? r : (r.mediaUrl || r.mediaUrlRelative || ''))).filter(Boolean);
    } else if (typeof result === 'string') {
      mediaUrls = [result];
    } else if (result.mediaUrls && Array.isArray(result.mediaUrls)) {
      mediaUrls = result.mediaUrls.filter(Boolean);
    } else if (result.mediaUrl) {
      mediaUrls = [result.mediaUrl];
    }

    if (mediaUrls.length === 0) return;

    const fullUrls = mediaUrls.map(u => {
      if (!u) return u;
      if (u.startsWith('http')) return u;
      return u.startsWith('/') ? this.path + u.slice(1) : this.path + u;
    });

    try {
      if (this.textEditor && typeof this.textEditor.insertImages === 'function') {
        this.textEditor.insertImages(fullUrls);
      } else {
        setTimeout(() => {
          if (this.textEditor && typeof this.textEditor.insertImages === 'function') {
            this.textEditor.insertImages(fullUrls);
          }
        }, 50);
      }
    } catch (e) {
      console.error('Error inserting images in editor', e);
    }

    const first = mediaUrls[0];
    let relativeFirst = first;
    if (relativeFirst && relativeFirst.startsWith(this.path)) {
      relativeFirst = relativeFirst.replace(this.path, '');
    }
    this.blogForm.patchValue({ profilePic: relativeFirst });
    this.profilePic = fullUrls[0];
    this.setExistingImage(this.profilePic);
  });
}





}

