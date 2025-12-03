import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import { MatSelectModule } from '@angular/material/select';
import { CommonModule } from '@angular/common';
import { InventoryService } from '../inventory.service';
import { ToastrService } from 'ngx-toastr';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'app-add-item-category',
  imports: [
   CommonModule,
      MatDialogModule,
      MatButtonModule,
      MatFormFieldModule,
      MatSelectModule,
      ReactiveFormsModule,

  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './add-item-category.component.html',
  styleUrl: './add-item-category.component.scss'
})
export class AddItemCategoryComponent {
  itemCategoryForm: FormGroup;
   private readonly inventoryService= inject(InventoryService);
   private readonly toastService = inject(ToastrService);
   private readonly dialogRef = inject(MatDialogRef<AddItemCategoryComponent>);

   constructor(private fb: FormBuilder) {
     this.itemCategoryForm = this.fb.group({
       itemCategoryName: ['', [Validators.required, Validators.minLength(3)]],
       description: ['' , Validators.maxLength(500)],
     });

     this.onFormChanges();
   }

   onFormChanges(): void {
     this.itemCategoryForm.valueChanges.subscribe((values: { price: any; discount: any; }) => {
       const { price, discount } = values;
       if (price && discount >= 0) {
         const finalPrice = price - (price * discount) / 100;
         this.itemCategoryForm.patchValue({ finalPrice }, { emitEvent: false });
       }
     });
   }

     // Submit form data
     onSubmit(): void {
       if (this.itemCategoryForm.valid) {
         console.log('Form Data:', this.itemCategoryForm.getRawValue());
         this.inventoryService.additemCategory(this.itemCategoryForm.value).subscribe(res => {
           console.log(res);
           if (res.status) {
            this.toastService.success('Item added successfully');
            this.dialogRef.close(res.data);            
          }else {
             this.toastService.error('Failed to add item');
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
