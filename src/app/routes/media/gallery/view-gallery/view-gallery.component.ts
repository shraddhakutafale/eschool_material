import { Component, Inject, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { environment } from '@env/environment';

@Component({
  selector: 'app-view-gallery',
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


  templateUrl: './view-gallery.component.html',
  styleUrl: './view-gallery.component.scss'
})
export class ViewGalleryComponent {
      public path: string = environment.uploadUrl;

  //  galleryForm: any;
    constructor(
      public dialogRef: MatDialogRef<ViewGalleryComponent>,
      @Inject(MAT_DIALOG_DATA) public gallery: any
    ) {
      console.log(gallery.coverImage);
       // Convert comma-separated string to array if needed
  if (gallery.galleryImages && typeof gallery.galleryImages === 'string') {
    this.gallery.galleryImages = gallery.galleryImages.split(',').map(img => img.trim());
  }

    }

    close() {
      this.dialogRef.close();
    }

}
