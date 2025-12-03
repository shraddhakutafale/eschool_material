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
import { BusinessContextService } from 'app/routes/business-context.service';
import { AuthService } from '@core';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-content',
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
  MatSelectModule],
  templateUrl: './content.component.html',
  styleUrl: './content.component.scss'
})
export class ContentComponent implements OnInit{

   private readonly translate = inject(TranslateService);
      private readonly dialog = inject(MtxDialog);
      private readonly toastservice = inject(ToastrService);
      private readonly websiteservice = inject(WebsiteService);
      private readonly businessContext = inject(BusinessContextService);
      private readonly authService = inject(AuthService);
      private readonly router = inject(Router);
    
    
   columns: MtxGridColumn[] = [
  {
    header: this.translate.stream('Name'),
    field: 'title',
    sortable: true,
    minWidth: 150,
  },
  {
    header: this.translate.stream('Menu'),
    field: 'menu',  
    minWidth: 150,
  },
  {
    header: this.translate.stream('Content'),
    field: 'content',  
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
      sortField = 'contentId';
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
        this.loadContentList();
         });
    
      }
      
loadContentList() {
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
    this.websiteservice.getAllContent(params).subscribe((res) => {
      this.list = res.data;
      this.totalRecords = res.pagination.totalItems;
      this.page = res.pagination.currentPage - 1;
      this.pageSize = res.pagination.perPage;
      this.isLoading = false;
    });

}


    
    edit(record: any) {
      console.log('Navigating with record:', record);
      this.router.navigate(['website/edit-content', record.contentId], {
        state: { content: record }
      });
    }


      
    
      view(value: any) {
        // const dialogRef = this.dialog.originalOpen(ViewGalleryComponent, {
        //   width: '600px',
        //   data: value,
        // });
        // dialogRef.afterClosed().subscribe(() => console.log('View dialog closed'));
      }
    
delete(record: any) {
  this.websiteservice.deleteContent(record).subscribe({
    next: (res: any) => {
      if (res.status) {
        this.toastservice.success('Content deleted successfully');
        this.loadContentList(); // reload the content list after deletion
      } else {
        this.toastservice.error(res.message || 'Failed to delete content');
      }
    },
    error: (err) => {
      console.error('Error deleting content:', err);
      this.toastservice.error('Failed to delete content');
    }
  });
}

    
      filters() {
        this.showFields = !this.showFields;
      }


  changeSelect(e: any) {
    console.log(e);
  }

  changeSort(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadContentList();

  }

  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadContentList();

  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadContentList();

  }




}
