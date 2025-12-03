import { Component, OnInit, inject } from '@angular/core';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatLineModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatCardContent, MatCardModule } from '@angular/material/card';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PageHeaderComponent } from '@shared';
import { MtxPhotoviewerModule } from '@ng-matero/extensions/photoviewer';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatMenuModule } from '@angular/material/menu';
import { Subscription } from 'rxjs';
import { BusinessContextService } from 'app/routes/business-context.service';
import { AuthService } from '@core';
import { DocumentManagementComponent } from '../document-management/document-management.component';
import { NaacService } from '../naac.service';
@Component({
  selector: 'app-iqac',
  imports: [  CommonModule,
              FormsModule,
              ReactiveFormsModule,
              MatButtonModule,
              MatCheckboxModule,
              MatRadioModule,
              MatIconModule,
              MtxGridModule,
              PageHeaderComponent,
              RouterModule,
              MatPaginator,
              MatCardModule,
              MatSelectModule],
  templateUrl: './iqac.component.html',
  styleUrl: './iqac.component.scss'
})
export class IqacComponent implements OnInit {
 private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly toastservice = inject(ToastrService);
    private readonly naacservice = inject(NaacService);

    private readonly businessContext = inject(BusinessContextService);
    private readonly authService = inject(AuthService);

    private readonly router = inject(Router);


  columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('Name'),
      field: 'name',
      sortable: true,
      minWidth: 150,
    },
    {
      header: this.translate.stream('Type'),
      field: 'type',
      minWidth: 200,
    },

     {
      header: this.translate.stream('URL'),
      field: 'url',
      minWidth: 200,
    },
    {
      header: this.translate.stream('Created Date'),
      field: 'createdDate',
      minWidth: 150,
      width: '150px',
    },
    {
      header: this.translate.stream('Operation'),
      field: 'operation',
      minWidth: 200,
      width: '200px',
      pinned: 'right',
      type: 'button',
      buttons: [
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
  sortField = 'documentId';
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
    businessId: number = 0;
    businessSub!: Subscription;

  ngOnInit(): void {
     this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
    this.isLoading = false;
    this.loadNaacList();
     });

  }

loadNaacList() {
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

  this.naacservice.getAllNaac(params).subscribe((res) => {
    this.list = res.data.map((item: any) => {
      return {
        ...item,
        url: item.url ? decodeURIComponent(item.url.split('/').pop()) : ''
      };
    });

    this.totalRecords = res.pagination.totalItems;
    this.page = res.pagination.currentPage - 1;
    this.pageSize = res.pagination.perPage;
    this.isLoading = false;
  });
}

add(value: any = null) {
  const dialogRef = this.dialog.originalOpen(DocumentManagementComponent, {
    width: '600px',
    data: value,
  });
  dialogRef.afterClosed().subscribe(() => console.log('View dialog closed'));
}


 


   edit(record: any) {
    console.log(record);
    this.router.navigate(['gallery/add-gallery', record.galleryId], {
      state: { gallery: record },
    });
  }

  
  


  view(value: any) {
    // const dialogRef = this.dialog.originalOpen(ViewGalleryComponent, {
    //   width: '600px',
    //   data: value,
    // });
    // dialogRef.afterClosed().subscribe(() => console.log('View dialog closed'));
  }

delete(document: any) {
  const payload = { documentId: document.documentId }; // Correct key

  this.naacservice.delete(payload).subscribe((res) => {
    if (res.status) {
      this.toastservice.success('Document deleted successfully');
      this.loadNaacList();

      // Filter out the deleted document from the list
      this.list = this.list.filter(item => item.documentId !== document.documentId);
    } else {
      this.toastservice.error('Failed to delete document');
    }
  });
}

  filters() {
    this.showFields = !this.showFields;
  }


  filterSearch() {
  }

  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
  }




  changeSelect(e: any) {
    console.log(e);
  }

  changeSort(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
  }

  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
  }

}
