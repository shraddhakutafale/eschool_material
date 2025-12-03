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
import { ViewPoComponent } from 'app/routes/po/view-po/view-po.component';

@Component({
  selector: 'app-view-quote',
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
  templateUrl: './view-quote.component.html',
  styleUrl: './view-quote.component.scss'
})
export class ViewQuoteComponent {
// constructor(
//     public dialogRef: MatDialogRef<ViewQuoteComponent>,
//     @Inject(MAT_DIALOG_DATA) public quote: any
//   ) {
//     console.log(this.quote);
//   }

constructor(
  public dialogRef: MatDialogRef<ViewQuoteComponent>,
  @Inject(MAT_DIALOG_DATA) public quote: any
) {
  this.quote = quote;  // Access the passed quote data
  console.log(this.quote);  // You can see the quote data here

  // Example: Accessing items inside the quote
  this.quote.items.forEach((item: any) => {
    console.log(item);
  });
}


  close() {
    this.dialogRef.close();
  }
}
