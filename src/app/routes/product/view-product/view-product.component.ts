import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, Inject, OnInit } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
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
import { AuthService } from '@core';
import { environment } from '@env/environment';
import { InventoryService } from 'app/routes/inventory/inventory.service';

@Component({
  selector: 'app-view-product',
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
  ],

  schemas: [CUSTOM_ELEMENTS_SCHEMA],

  templateUrl: './view-product.component.html',
  styleUrl: './view-product.component.scss',
})
export class ViewProductComponent implements OnInit {
  public path: string = environment.uploadUrl;
  public itemCategories: any[] = []; // Store categories
  public businessId: number = 0;
  private readonly authService = inject(AuthService);

  // productForm: any;
  constructor(
    public dialogRef: MatDialogRef<ViewProductComponent>,
    @Inject(MAT_DIALOG_DATA) public product: any,
    private inventoryService: InventoryService // Inject the service
  ) {
    console.log(product.coverImage);
    console.log(product.productImages);
  }
  getImageUrl(relativePath: string): string {
    const baseUrl = this.path; // Ensure this points to your server's static file directory
    return relativePath.startsWith('http') ? relativePath : baseUrl + relativePath;
  }
  ngOnInit(): void {
    this.authService.user().subscribe((user: any) => {
      this.businessId = user.businessId;
      this.loadItemCategories();
    });
  }

  // Fetch item categories from API
  loadItemCategories(): void {
    let body = {
      businessId: this.businessId
    };
    this.inventoryService.getAllItemCategory(body).subscribe((response: any) => {
      this.itemCategories = response.data;
    });
  }

  // Get category name from ID
  getCategoryName(categoryId: number): string {
    const category = this.itemCategories.find(cat => cat.itemCategoryId === categoryId);
    return category ? category.itemCategoryName : 'Unknown Category';
  }

  close() {
    this.dialogRef.close();
  }
}
