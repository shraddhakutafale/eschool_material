import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator } from '@angular/material/paginator';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterModule } from '@angular/router';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { PageHeaderComponent } from '@shared';
import { ToastrService } from 'ngx-toastr';
import { WebsiteService } from '../website.service';
import { AuthService } from '@core';
import { Subscription } from 'rxjs';
import { AddHomeScrollingLinkComponent } from '../add-home-scrolling-link/add-home-scrolling-link.component';

@Component({
  selector: 'app-home-scrolling-link',
  imports: [      CommonModule,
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
  templateUrl: './home-scrolling-link.component.html',
  styleUrl: './home-scrolling-link.component.scss'
})
export class HomeScrollingLinkComponent implements OnInit {
     private readonly translate = inject(TranslateService);
      private readonly dialog = inject(MtxDialog);
      private readonly toastservice = inject(ToastrService);
        private readonly websiteservice = inject(WebsiteService);
    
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
    header: this.translate.stream('Value'),
    field: 'value',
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
      sortField = 'scrollingId';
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
        this.loadScrollingList();
         });
    
      }
    
  loadScrollingList() {
    this.isLoading = true;
    const params = {
      page: this.page + 1,
      perPage: this.pageSize,
      sortField: this.sortField,
      sortOrder: this.sortOrder,
      search: this.searchTerm,
      filter: this.filter,
      businessId: parseInt(this.businessId as any, 10) || 0
    };
  
    this.websiteservice.getAllScrolling(params).subscribe((res) => {
      this.list = res.data.map((item: any) => {
        let fileName = '';
        if (item.menuType === 'File' && item.value) {
          const urlParts = item.value.split('/');
          fileName = urlParts[urlParts.length - 1].split('_').slice(1).join('_'); 
        }
  
        return {
          ...item,
          displayValue: item.menuType === 'File' ? fileName : item.value
        };
      });
  
      this.totalRecords = res.pagination.totalItems;
      this.page = res.pagination.currentPage - 1;
      this.pageSize = res.pagination.perPage;
      this.isLoading = false;
    });
  }
  
    
  add(value: any = null) {
    const dialogRef = this.dialog.originalOpen(AddHomeScrollingLinkComponent, {
      width: '600px',
      data: value,
    });
  
    dialogRef.afterClosed().subscribe((result) => {
      if (result) { // only reload if a menu was actually added/updated
        this.loadScrollingList();
      }
    });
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
     delete(value: any) {
    this.websiteservice.deletescrolling(value).subscribe((res) => {
      if (res.status) {
        this.toastservice.success('Scrolling deleted successfully');
       this.loadScrollingList();
        this.list = this.list.filter(scrolling => scrolling.scrollingId !== value.scrollingId);
      } else {
        this.toastservice.error('Failed to delete Scrolling');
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
