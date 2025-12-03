import { CommonModule } from '@angular/common';
import { Component, ElementRef, inject, Renderer2 } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '@core';
import { environment } from '@env/environment';
import { MtxDialogModule, MtxDialog } from '@ng-matero/extensions/dialog';
import { CropperComponent } from '@shared';
import { AddFieldComponent } from 'app/routes/product/add-field/add-field.component';
import { ProductService } from 'app/routes/product/product.service';
import { Validators } from 'ngx-editor';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-add-course-group',
  imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        MtxDialogModule
  ],
  templateUrl: './add-course-group.component.html',
  styleUrl: './add-course-group.component.scss'
})
export class AddCourseGroupComponent {
  private readonly fb = inject(FormBuilder);
  private readonly dialog = inject(MtxDialog);
  private readonly renderer = inject(Renderer2);
  private readonly el = inject(ElementRef);
  private readonly productService = inject(ProductService);
  private readonly toastService = inject(ToastrService);
      private readonly authService = inject(AuthService);
  
  private readonly router = inject(Router)
  businessId: number = 0;
  businessSub!: Subscription;
  coverImage: string | null = null;
  public path: string = environment.uploadUrl;
  categoryForm : FormGroup = this.fb.group({});
  returnUrl: string = '';  // Variable to store the dynamic return URL
  formStructure: any[] = [];
  constructor( private activatedRoute: ActivatedRoute  ) {
    const category = history.state.category;
    if(category){
      console.log('Editing category with data:', category);
      this.setExistingImage(this.path + category.coverImage);
      this.categoryForm = this.fb.group({
        itemCategoryId: [category.itemCategoryId],
        itemCategoryName: [category.itemCategoryName, Validators.required],
        coverImage: [category.coverImage],
        itemTypeId: [category.itemTypeId],
        description: [category.description],

        businessId: [category. businessId],
        gstTax:[category.gstTax],
        hsnCode:[category.hsnCode],
      })
    }else{
      this.categoryForm = this.fb.group({
        itemCategoryId: [''],
        itemCategoryName: ['', Validators.required],
        coverImage: [''],
        description: [''],
        gstTax:[''],
        hsnCode:[''],
        itemTypeId:[''],
         businessId:[''],

      })
    }

  }
  ngOnInit(): void {
       this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;
    this.activatedRoute.queryParams.subscribe(params => {
      this.returnUrl = params['returnUrl'] || '/';  // Default to home if no returnUrl
        });
    });
  }

  addField(){
     const dialogRef = this.dialog.originalOpen(AddFieldComponent, {
        width: '800px',
        data: {
          title: 'Add Field',
          fields: this.categoryForm.controls

        },
      });

      dialogRef.afterClosed().subscribe((updatedProduct) => {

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
            this.coverImage =result;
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

  addCategory() {
    console.log(this.categoryForm.value);
    this.categoryForm.markAllAsTouched();
    if(this.categoryForm.valid){
      this.categoryForm.value.businessId = this.businessId || 0;

      const formData = new FormData();

      // Append all form data (other product details)
      for (const key in this.categoryForm.value) {
        if (this.categoryForm.value.hasOwnProperty(key)) {
          if (key === 'coverImage') {
            continue;
          }else{
            formData.append(key, this.categoryForm.value[key]);
          }
        }
      }
      // Convert and append the cover image (base64 to Blob)
      if (this.coverImage) {
        const coverImageBlob = this.base64ToBlob(this.coverImage);
        formData.append('coverImage', coverImageBlob, 'cover_image.jpg'); // Append as binary data
      }
      formData.append('itemTypeId', '1');
      // Check if productId exists to decide whether to update or add
      if (this.categoryForm.value.itemCategoryId) {
        // Update existing product
          this.categoryForm.value.businessId = this.businessId || 0;

        this.productService.updateCategory(formData).subscribe((res) => {
          if (res.status) {
            console.log
            this.toastService.success('Category updated successfully');
            this.router.navigate([this.returnUrl]); // Redirect to the URL captured from the query params
          } else {
            this.toastService.error('Failed to update product');
          }
        });
      } else {
        // Add new product
          this.categoryForm.value.businessId = parseInt(this.businessId as any, 10) || 0;
        this.productService.addCategory(formData).subscribe((res) => {
          if (res.status) {
            this.toastService.success('Category added successfully');
            this.router.navigate([this.returnUrl]); // Redirect to the URL captured from the query params
          } else {
            this.toastService.error('Failed to add product');
          }
        });
      }

    }else{
      console.log('Form is invalid');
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
}
