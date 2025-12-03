import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';
import { AuthService } from '@core/authentication/auth.service';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { PageHeaderComponent } from '@shared';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { AddFooterComponent } from '../add-footer/add-footer.component';
import { SettingsService } from '../settings.service';

@Component({
  selector: 'app-footer-details',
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
        MatSelectModule,
        MatDialogModule
  ],
  templateUrl: './footer-details.component.html',
  styleUrl: './footer-details.component.scss'
})
export class FooterDetailsComponent {
  private readonly translate = inject(TranslateService);
   private readonly dialog = inject(MtxDialog);
   private readonly toastservice = inject(ToastrService);
   private readonly router = inject(Router);
   private readonly settingsService = inject(SettingsService); 
   private readonly authService = inject(AuthService);
     
 
   columns: MtxGridColumn[] = [
     {
       header: this.translate.stream('title'),
       field: 'title',
       sortable: true,
       minWidth: 150,
       width: '150px',
     },
    
 
     {
       header: this.translate.stream('Created Date'),
       field: 'createdDate',
       minWidth: 150,
       width: '150px',
     },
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
 
        //  {
        //    type: 'icon',
        //    icon: 'visibility',
        //    tooltip: this.translate.stream('view'),
        //    click: record => this.view(record),
        //  },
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
   businessId: number = 0;
   businessSub!: Subscription;
   totalRecords = 0;
   pageSize = 10;
   page = 0;
   sortField = 'footerId';
   sortOrder = 'desc';
   searchTerm = '';
   filter: any = {};
   showFields = false;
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
 
 
  ngOnInit() {
     this.authService.user().subscribe((user) => {
       this.businessId = user?.businessId || 0;
       this.loadFooterList();
     });
   }
   loadFooterList() {
     this.isLoading = true;
     const params = {
       page: this.page + 1,  // API expects 1-based index
       perPage: this.pageSize,
       sortField: this.sortField,
       sortOrder: this.sortOrder,
       search: this.searchTerm,
       filter: this.filter,
       businessId: parseInt(this.businessId as any, 10) || 0
 
     };
     this.settingsService.getAllFooterPaging(params).subscribe((res) => {
       this.list = res.data;
       this.totalRecords = res.pagination.totalItems;
       this.page = res.pagination.currentPage - 1;
       this.pageSize = res.pagination.perPage;
       this.isLoading = false;
     });
   }
 
 
 
   onDateRangeChange() {
     const today = new Date();
     const todayString = today.toISOString().split('T')[0]; // Get today's date in YYYY-MM-DD format
 
     if (this.filter.dateRange === 'last7days') {
       const last7Days = new Date();
       last7Days.setDate(today.getDate() - 7);
       this.filter.startDate = last7Days.toISOString().split('T')[0];
       this.filter.endDate = todayString;
     } else if (this.filter.dateRange === 'last30days') {
       const last30Days = new Date();
       last30Days.setDate(today.getDate() - 30);
       this.filter.startDate = last30Days.toISOString().split('T')[0];
       this.filter.endDate = todayString;
     } else if (this.filter.dateRange === 'custom') {
       this.filter.startDate = this.filter.startDate || todayString;
       this.filter.endDate = this.filter.endDate || todayString;
 
     } else {
       this.filter.startDate = '';
       this.filter.endDate = '';
     }
 
     this.loadFooterList();
   }
 
 
   filterSearch() {
     this.loadFooterList();
   }
 
   clearFilter() {
     this.searchTerm = '';
     this.filter = {};
     this.loadFooterList();
   }
 


 add(value: any = null) {
    const dialogRef = this.dialog.originalOpen(AddFooterComponent, {
      width: '600px',
      data: value,
    });
    dialogRef.afterClosed().subscribe(() => {
      this.loadFooterList();
    });

    
  }

  filters() {
     this.showFields = !this.showFields;  // Toggle the visibility of fields when the button is clicked
   }
 
 edit(footer: any) {
  const ref = this.dialog.originalOpen(AddFooterComponent, {
    width: '600px',
    data: { footer }  // pass the footer to edit
  });

  ref.afterClosed().subscribe(result => {
    if (result) this.loadFooterList(); // reload list after save
  });
}


 
  delete(value: any) {
    const payload = { footerId: value.footerId }; 

    this.settingsService.deleteFooter(payload).subscribe((res: any) => {
      if (res.status) {
        this.toastservice.success('Footer  deleted successfully');
        this.loadFooterList(); 
      } else {
        this.toastservice.error(res.message || 'Failed to delete footer ');
      }
    });
  }


   changeSelect(e: any) {
     console.log(e);
   }
 
   changeSort(e: any) {
     console.log(e);
     this.pageSize = e.pageSize;
     this.page = e.pageIndex;
     this.loadFooterList();
   }
 
   changePage(e: any) {
     console.log(e);
     this.pageSize = e.pageSize;
     this.page = e.pageIndex;
     this.loadFooterList();
   }
 
   changePageSize(e: any) {
     console.log(e);
     this.pageSize = e.pageSize;
     this.page = e.pageIndex;
     this.loadFooterList();
   }
 
     

}
