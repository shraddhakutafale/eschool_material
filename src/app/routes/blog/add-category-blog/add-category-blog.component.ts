import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';
import { ProductService } from 'app/routes/product/product.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-category-blog',
  imports:
   [ 
      CommonModule,
      MatDialogModule,
      MatButtonModule,
      MatFormFieldModule,
      MatInputModule,
      ReactiveFormsModule
    ],
  templateUrl: './add-category-blog.component.html',
  styleUrl: './add-category-blog.component.scss'
})
export class AddCategoryBlogComponent {
  categoryForm: FormGroup;
    private dialogRef = inject(MatDialogRef<AddCategoryBlogComponent>);
      private readonly productService = inject(ProductService);
      private readonly toastService = inject(ToastrService);
      private readonly router = inject(Router)
        returnUrl: string = '';  // Variable to store the dynamic return URL

  
    constructor(private fb: FormBuilder) {
      this.categoryForm = this.fb.group({
        itemCategoryName: []
      });
    }
  
    onSubmit(): void {
      this.categoryForm.markAllAsTouched();
  
      if (this.categoryForm.valid) {
        this.dialogRef.close({ categoryName: this.categoryForm.value.categoryName });
      }
    }


addCategory() {
  console.log(this.categoryForm.value);
  this.categoryForm.markAllAsTouched();

  if (this.categoryForm.valid) {
    const formData = new FormData();

    // Append form fields (excluding image)
    for (const key in this.categoryForm.value) {
      if (this.categoryForm.value.hasOwnProperty(key) && key !== 'coverImage') {
        formData.append(key, this.categoryForm.value[key]);
      }
    }

 

    // Add static item type
    formData.append('itemTypeId', '5');

    // Add new category
    this.productService.addCategory(formData).subscribe((res) => {
      if (res.status) {
        this.toastService.success('Category added successfully');

        // Optionally emit to parent or close dialog if needed
        // Example: this.categoryAdded.emit(res.data);
        // or if using MatDialog: this.dialogRef.close(res.data);

        this.router.navigate(['/blog/add-blog']); // Redirect or update UI
      } else {
        this.toastService.error('Failed to add category');
      }
    });
  } else {
    console.log('Form is invalid');
  }
}

    onClose(): void {
      this.dialogRef.close();
    }

}
