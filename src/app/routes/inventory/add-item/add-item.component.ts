import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { InventoryService } from '../inventory.service';
import { ToastrService } from 'ngx-toastr';
import { da } from 'date-fns/locale';
import { CropperComponent } from '@shared';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { AuthService } from '@core';

@Component({
  selector: 'app-add-item',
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
    MtxDialogModule
  ],
  schemas : [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './add-item.component.html',
  styleUrls: ['./add-item.component.scss']
})
export class AddItemComponent implements OnInit {
  itemForm: FormGroup;
  private readonly inventoryService= inject(InventoryService);
  private readonly toastService = inject(ToastrService);
  private readonly dialog = inject(MtxDialog);
  private readonly authService = inject(AuthService);
  private readonly dialogRef = inject(MatDialogRef<AddItemComponent>);
  private fb = inject(FormBuilder);
  imageChangedEvent: Event | null = null;
  croppedImage = '';
  itemCategories : any[] = [];
  units : any[] = [];
  private data = inject(MAT_DIALOG_DATA);
  businessId: number = 0;

  constructor() {
    if(this.data) {
      this.itemForm = this.fb.group({
        itemId: [this.data.itemId],
        itemName: [this.data.itemName, [Validators.required, Validators.minLength(3)]],
        brandName: [this.data.brandName],
        itemCategoryId: [this.data.itemCategoryId, Validators.required],
        unit: [this.data.unit],
        unitSize: [this.data.unitSize],
        mrp: [this.data.costPrice, [Validators.required]],
        discountType: [this.data.discountType],
        discount: [this.data.discount],
        gstPercentage: [this.data.gstPercentage, [Validators.required]],
        barcode: [this.data.barcode],
        hsnCode: [this.data.hsnCode],
        minStockLevel: [this.data.minStockLevel],
        description: [this.data.description]
      });

    }else{
      this.itemForm = this.fb.group({
        itemName: ['', [Validators.required, Validators.minLength(3)]],
        brandName: [''],
        itemCategoryId: ['', Validators.required],
        unit: [''],
        unitSize: [''],
        mrp: [0, [Validators.required]],
        discountType: [''],
        discount: [0],
        gstPercentage: [0, [Validators.required]],
        barcode: [''],
        hsnCode: [''],
        minStockLevel: [''],
        description: ['']
      });
    }
    this.onFormChanges();
  }

  ngOnInit(): void {
    this.authService.user().subscribe((user: any) => {
      this.businessId = user.businessId;
      this.itemForm.patchValue({ businessId: this.businessId });
      this.loadItemCategories();
      this.loadUnits();
    });

  }

  loadUnits(): void {
    this.inventoryService.getAllUnits().subscribe((response: any) => {
      this.units = response.data;
    });
  }

  loadItemCategories(): void {
    let body = {
      businessId: this.businessId,
    }
    this.inventoryService.getAllItemCategory(body).subscribe((response: any) => {
      this.itemCategories = response.data;
    });
  }

  onFileChange(event: Event): void {
    const dialog = this.dialog.originalOpen(CropperComponent, {
      data: event,
    });

    dialog.afterClosed().subscribe((result:any) => {
      if (result) {
        this.croppedImage = result;
        this.itemForm.patchValue({ coverImage: result });
      }
    });
  }

  removeImage(): void {
    this.croppedImage = '';
    this.itemForm.patchValue({ coverImage: '' });
  }

  // Calculate Final Price on form changes
  onFormChanges(): void {
    this.itemForm.valueChanges.subscribe(values => {
      const { price, discount } = values;
      if (price && discount >= 0) {
        const finalPrice = price - (price * discount) / 100;
        this.itemForm.patchValue({ finalPrice }, { emitEvent: false });
      }
    });
  }

    // Submit form data
  onSubmit(): void {
    console.log('Form Data:', this.itemForm.getRawValue());
    this.itemForm.markAllAsTouched();
      if (this.itemForm.valid) {
        if(this.itemForm.value.itemId == '' || this.itemForm.value.itemId == null || this.itemForm.value.itemId == undefined){
          this.inventoryService.additem(this.itemForm.value).subscribe(res => {
            console.log(res);
            if (res.status) {
              console.log('Item added successfully');
              this.toastService.success('Item added successfully');
              this.dialogRef.close();
            }else{
              console.log('Item not added');
              this.toastService.error('Item not added');
            }
          });
        } else {
          this.inventoryService.updateitem(this.itemForm.value).subscribe(res => {
            console.log(res);
            if (res.status) {
              console.log('Item updated successfully');
              this.toastService.success('Item updated successfully');
              this.dialogRef.close();
            }else{
              console.log('Item not updated');
              this.toastService.error('Item not updated');
            }
          });
        }

      } else {
        console.log('Form is invalid');
      }
    }

    // Close the dialog
    onClose(): void {
      this.dialogRef.close(); // Close the dialog
    }
}
