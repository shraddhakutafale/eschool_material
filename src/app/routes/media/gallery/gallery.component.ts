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
import { MediaService } from './media.service';
import { Router, RouterModule } from '@angular/router';
import { AddGalleryComponent } from './add-gallery/add-gallery.component';
import { CommonModule } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatMenuModule } from '@angular/material/menu';
import { ViewGalleryComponent } from './view-gallery/view-gallery.component';
import { Subscription } from 'rxjs';
import { BusinessContextService } from 'app/routes/business-context.service';
import { AuthService } from '@core';

@Component({
  selector: 'app-media-gallery',
  templateUrl: './gallery.component.html',
  styleUrl: './gallery.component.scss',
  imports: [
      CommonModule,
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
            MatCardContent,
            MatSelectModule
  ],
})
export class MediaGalleryComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly mediaService = inject(MediaService);
  private readonly toastservice = inject(ToastrService);
    private readonly businessContext = inject(BusinessContextService);
    private readonly authService = inject(AuthService);

    private readonly router = inject(Router);


  columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('Title'),
      field: 'galleryTitle',
      sortable: true,
      minWidth: 150,
    },
    {
      header: this.translate.stream('Description'),
      field: 'galleryDescription',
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
  sortField = 'galleryId';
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
    this.loadGalleryList();
    this.isLoading = false;
     });

  }

  loadGalleryList() {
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
    this.mediaService.getAllGalleryPaging(params).subscribe((res) => {
      this.list = res.data;
      this.totalRecords = res.pagination.totalItems;
      this.page = res.pagination.currentPage - 1;
      this.pageSize = res.pagination.perPage;
      this.isLoading = false;
    });
  }

  add() {
    this.router.navigate(['gallery/add-gallery']); // Change '/add-product' to the correct route
  }

 


   edit(record: any) {
    console.log(record);
    this.router.navigate(['gallery/add-gallery', record.galleryId], {
      state: { gallery: record },
    });
  }

  
  


  view(value: any) {
    const dialogRef = this.dialog.originalOpen(ViewGalleryComponent, {
      width: '600px',
      data: value,
    });
    dialogRef.afterClosed().subscribe(() => console.log('View dialog closed'));
  }

  delete(value: any) {
    this.mediaService.deleteGallery(value).subscribe((res) => {
      if (res.status) {
        this.toastservice.success('Gallery deleted successfully');
        this.loadGalleryList();
        // Filter out the deleted lead from the list
        this.list = this.list.filter(gallery => gallery.galleryId !== value.galleryId);

      } else {
        this.toastservice.error('Failed to delete gallery');
      }
    });
  }
  filters() {
    this.showFields = !this.showFields;
  }


  filterSearch() {
    this.loadGalleryList();
  }

  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
    this.loadGalleryList();
  }




  changeSelect(e: any) {
    console.log(e);
  }

  changeSort(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadGalleryList();
  }

  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadGalleryList();
  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadGalleryList();
  }
}
