import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, Inject } from '@angular/core';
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
import { environment } from '@env/environment';

@Component({
  selector: 'app-view-customer',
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
      MatCardModule,

  ],

    schemas: [CUSTOM_ELEMENTS_SCHEMA],

  templateUrl: './view-customer.component.html',
  styleUrl: './view-customer.component.scss'
})


export class ViewCustomerComponent {
    public path: string = environment.uploadUrl;

  constructor(
    public dialogRef: MatDialogRef<ViewCustomerComponent>,
    @Inject(MAT_DIALOG_DATA) public customer: any
  ) {
    console.log(customer);
  }


  close() {
    this.dialogRef.close();
  }
}


