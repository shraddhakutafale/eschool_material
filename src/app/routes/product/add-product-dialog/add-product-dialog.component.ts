import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ProductService } from '../product.service';
import { ToastrService } from 'ngx-toastr';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatOptionModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-add-product-dialog',
  imports: [ CommonModule,
        MatDialogModule,
        MatButtonModule,
        MatFormFieldModule,
        MatSelectModule,
        MatCardModule,
        MatOptionModule,
        MatIconModule,
        MatInputModule,
        ReactiveFormsModule,
        MatTooltipModule,
        MatCardModule,],
  templateUrl: './add-product-dialog.component.html',
  styleUrl: './add-product-dialog.component.scss'
})
export class AddProductDialogComponent {
 private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<AddProductDialogComponent>);
  private readonly productService = inject(ProductService);
  private readonly toastService = inject(ToastrService);
  private readonly router = inject(Router);
  private data = inject(MAT_DIALOG_DATA);
  productForm: FormGroup;
  filteredItems:any[]=[]
  serviceList:any[]=[];

  services=['wegweg','wegwegwg','ewgegr'];


  constructor() {
      this.productForm = this.fb.group({
        itemName: [''],
        itemTypeId: [2],
        sku: [''],
        mrp:['']
      });

      // this.loadServiceList();
  }

  onSubmit(): void {
    this.productForm.markAllAsTouched();  
    if (this.productForm.valid) {
      const formData = new FormData();
      formData.append('itemTypeId', this.productForm.value.itemTypeId);
      formData.append('itemName', this.productForm.value.itemName);
      formData.append('sku', this.productForm.value.sku);
      formData.append('mrp', this.productForm.value.mrp);

      this.productService.addProduct(formData).subscribe((res) => {
        if (res.status) {
          this.toastService.success('Item added successfully');
           this.dialogRef.close();  
        } else {
          this.toastService.error('Customer not added');
        }
      });
    } else {
      console.log('Form is invalid');
      // Optionally show a toast or validation message if the form is invalid
    }
  }
  


  onClose(): void {
    this.dialogRef.close();
  }


   loadServiceList() {
          const params = {
           
            itemTypeId: 2,  // Filter by itemTypeId = 1 (Course)
            businessId:  0,
             filter: {},

          };

          this.productService.getAllProductPaging(params).subscribe(
            (res: any) => {
              console.log('API Response:', res);  // Log the entire API response

              if (res && res.data) {
                // Apply the filtering logic here (example: filter based on itemTypeId)
                // this.list = res.data.filter((product: { itemTypeId: any; }) => Number(product.itemTypeId) === 2);

                this.serviceList = res.data;
                console.log('Filtered Products (itemTypeId = 2):', this.serviceList);  // Log the filtered products
              } else {
                console.log('No products found or empty data.');
              }

            
            },
            (error: any) => {
              console.error('Error fetching products:', error);
            }
          );
        }


}
