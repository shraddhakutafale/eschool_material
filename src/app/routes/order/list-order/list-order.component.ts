import { Component, OnInit, ViewChild, inject } from '@angular/core';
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
import { AddAssignComponent } from 'app/routes/order/add-assign/add-assign.component';
import { ViewOrderComponent } from '../view-order/view-order.component';
import { OrderStatusComponent } from '../order-status/order-status.component';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatFormField } from "@angular/material/form-field";
import { MatSelect } from "@angular/material/select";
import { MatMenu, MatMenuModule } from "@angular/material/menu";

@Component({
  selector: 'app-list-order',
  templateUrl: './list-order.component.html',
  styleUrls: ['./list-order.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatRadioModule,
    MatIconModule,
    MtxGridModule,
    PageHeaderComponent,
    MatPaginatorModule,
    MatCardModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDialogModule,
    MatMenuModule,
    
    MatButtonModule,
],
})
export class ListOrderComponent implements OnInit {

  private readonly translate = inject(TranslateService);
 private readonly dialog = inject(MatDialog);
  private readonly toastservice = inject(ToastrService);
  private readonly router = inject(Router);

  private readonly orderService = inject(OrderService);
  columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('Order No'),
      field: 'orderNo',
      sortable: true,
      minWidth: 100,
      width: '200px',
    },
    // {
    //   header: this.translate.stream('Order Code'),
    //   field: 'orderCode',
    //   sortable: true,
    //   minWidth: 170,
    //   width: '170px',
    // },
    {
      header: this.translate.stream('Order Date'),
      field: 'orderDate',
      sortable: true,
      minWidth: 150,
      width: '150px',
    },
    {
      header: this.translate.stream('Customer Name'),
      field: 'businessNameFor',
      minWidth: 150,
      width: '150px',
    },

    {
      header: this.translate.stream('Mobile No'),
      field: 'mobileNo',
      minWidth: 150,
      width: '150px',
    },
{
  header: this.translate.stream('Status'),
  field: 'status',
  minWidth: 150,
  width: '150px',
  formatter: (record) => record.status || '',
  type: 'button',
  buttons: [
    {
      type: 'icon',
      icon: 'pending_actions', // Material icon for status
      tooltip: this.translate.stream('Change Status'),
    }
  ]
}


,


    {
      header: this.translate.stream('operation'),
      field: 'operation',
      minWidth: 200,
      width: '200px',
      pinned: 'right',
      type: 'button',
      buttons: [
        {
          type: 'icon',
          icon: 'edit',
          tooltip: this.translate.stream('edit'),
          click: record => this.edit(record),
        },

        {
          type: 'icon',
          icon: 'visibility',
          tooltip: this.translate.stream('view'),
          click: record => this.view(record),
        },
        {
          type: 'icon',
          color: 'warn',
          icon: 'delete',
          tooltip: this.translate.stream('delete'),
          pop: {
            title: this.translate.stream('confirm_delete'),
            closeText: this.translate.stream('close'),
            okText: this.translate.stream('ok'),
          },
          click: record => this.delete(record),
        },
      ],
    },
  ];

  list: any[] = [];
  isLoading = true;
  totalRecords = 0;
  pageSize = 10;
  page = 0;
  sortField = 'orderId';
  sortOrder = 'desc';
  searchTerm = '';
  // filter: any = {};
  multiSelectable = true;
  rowSelectable = true;
  hideRowSelectionCheckbox = false;
  showToolbar = true;
  columnHideable = true;
  columnSortable = true;
  columnPinnable = true;
  rowHover = false;
  rowStriped = false;
  showPaginator = false;
  expandable = false;
  columnResizable = false;
  showFields = false;
  selectedOrderId: number = 0;
  filter: any = {
  orderNo: '',
  orderDate: '',
  businessNameFor: '',
  mobileNo: '',
  orderId: '',
  emailId: '',
  createdDate: '',
  status: '' // Default value so the field isn't blank
};

  ngOnInit() {
    this.loadOrderList();
    this.isLoading = false;
  }

  loadOrderList() {
  this.isLoading = true;
  const params = {
    page: this.page + 1,
    perPage: this.pageSize,
    sortField: this.sortField,
    sortOrder: this.sortOrder,
    search: this.searchTerm,
    filter: this.filter,
  };

  this.orderService.getAllOrderPaging(params)?.subscribe(res => {
    this.list = res.data.map(order => ({
      ...order,
      orderId: order.orderId || order.id,
      status: order.status || 'Pending'
    }));

    if (this.list.length > 0) {
      this.selectedOrderId = this.list[0].orderId;
    }

    this.isLoading = false;
  });
}


  onRowClick(event: any) {
  const row = event?.rowData;

  console.log(' Row clicked:', row);

  if (!row?.orderId) {
    console.warn(' Order ID is missing from the row:', row);
    return;
  }

  this.dialog.open(OrderStatusComponent, {
    width: '500px',
    data: {
      orderId: row.orderId,
      status: row.status || 'Pending',
      message: row.message || ''
    }
  });
}



  filterSearch() {
    this.loadOrderList();
  }


  clearFilter() {
    this.searchTerm = '';
    this.filter = { orderDate: '',
  businessNameFor: '',
  mobileNo: '',
  status: ''  };
    this.loadOrderList();
  }
 

// openPendingPopup(order: any) {
//     this.dialog.open(OrderStatusComponent, {
//       width: '400px',
//       data: order
//     });
//   }



  add() {
    this.router.navigate(['order/add-order']); // Change '/add-product' to the correct route
  }

  edit(record: any) {
    console.log(record);
    this.router.navigate(['/order/add-order', record.orderId], {
      state: { order: record },
    });
  }

 view(value: any) {
  const dialogRef = this.dialog.open(ViewOrderComponent, {
    width: '600px',
    data: value,  // Pass order details to the View component
  });

  dialogRef.afterClosed().subscribe(() => {
    console.log('View dialog closed');
  });
}


  delete(value: any) {
    this.orderService.deleteOrder(value).subscribe(res => {
      if (res.status) {
        this.toastservice.success('Order deleted successfully');

        // Filter out the deleted Order from the list
        this.list = this.list.filter(order => order.orderId !== value.orderId);
      } else {
        this.toastservice.error('Failed to delete Order');
      }
    });
  }

  // assign() {
  //   const selectedUsers = this?.grid?.rowSelection.selected;
  //   if (selectedUsers?.length === 0) {
  //     this.toastservice.error('Please select at least one user');
  //     return;
  //   }else{
  //     const dialogRef = this.dialog.originalOpen(AddAssignComponent, {
  //       width: '600px',
  //       data:{selectedUsers},
  //     });

  //     dialogRef.afterClosed().subscribe(() => {
  //       this.loadOrderList();
  //     }
  //     );
  //   }
  // }

  filters() {
    this.showFields = !this.showFields; // Toggle the visibility of fields when the button is clicked
  }
  changeSelect(e: any) {
    console.log(e);
  }

  changeSort(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadOrderList();
  }

  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadOrderList();
  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadOrderList();
  }
}
