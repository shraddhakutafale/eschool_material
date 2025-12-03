import { Component, inject, Inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGrid, MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule, MatOption } from '@angular/material/core';
import { PageHeaderComponent } from '@shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatCard, MatCardContent, MatCardModule } from '@angular/material/card';
import { OrderService } from '../order.service';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogContent, MatDialogActions, MatDialogModule } from '@angular/material/dialog';
import { MatFormField, MatLabel } from "@angular/material/form-field";

@Component({
  selector: 'app-order-status',
  imports: [CommonModule,
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatRadioModule,
    MatIconModule,
    MtxGridModule,
    MatPaginatorModule,
    MatCardModule,
    MatDatepickerModule,
    MatDialogModule,
    MatNativeDateModule],
  templateUrl: './order-status.component.html',
  styleUrl: './order-status.component.scss'
})
export class OrderStatusComponent {
orderId!: number;
  status: string = 'Pending';
  message: string = '';

  constructor(
    private orderService: OrderService,
    private dialogRef: MatDialogRef<OrderStatusComponent>,
   @Inject(MAT_DIALOG_DATA) public data: any
)  {}

  ngOnInit(): void {
    if (!this.data?.orderId) {
      alert('Order ID is missing!');
      this.dialogRef.close();
      return;
    }

    this.orderId = this.data.orderId;
    this.status = this.data.status || 'Pending';
    this.message = this.data.message || '';
    console.log('Order ID:', this.data.orderId);

  }

  updateStatus(): void {
    if (!this.orderId) {
      alert('Order ID is required to update status.');
      return;
    }

    const payload = {
      orderId: this.orderId,
      status: this.status,
      message: this.message
    };

    this.orderService.updateOrderStatus(payload).subscribe({
      next: () => {
        // alert(' Status updated successfully!');
        this.dialogRef.close({ updated: true });
      },
      error: (err) => {
        console.error('Failed to update order status', err);
        alert('⚠️ Failed to update status. Please check your network or backend.');
      }
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }


}
