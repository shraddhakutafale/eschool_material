import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatOptionModule, MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-view-po',
  imports: [CommonModule,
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
          MatCardModule,],
  templateUrl: './view-po.component.html',
  styleUrl: './view-po.component.scss'
})
export class ViewPoComponent {
  constructor(
    public dialogRef: MatDialogRef<ViewPoComponent>,
    @Inject(MAT_DIALOG_DATA) public po: any
  ) {
    this.po = po;  // Access the passed po data
    console.log(this.po);  // You can see the po data here
  
    // Example: Accessing items inside the po
    this.po.items.forEach((item: any) => {
      console.log(item);
    });
  }


  close() {
    this.dialogRef.close();
  }
}
