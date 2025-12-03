import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-add-category-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
  ],
  templateUrl: './add-category-dialog.component.html',
  styleUrl: './add-category-dialog.component.scss'
})
export class AddCategoryDialogComponent {
  categoryForm: FormGroup;
  private dialogRef = inject(MatDialogRef<AddCategoryDialogComponent>);

  constructor(private fb: FormBuilder) {
    this.categoryForm = this.fb.group({
      categoryName: ['', Validators.required]
    });
  }

  onSubmit(): void {
    this.categoryForm.markAllAsTouched();

    if (this.categoryForm.valid) {
      this.dialogRef.close({ categoryName: this.categoryForm.value.categoryName });
    }
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
