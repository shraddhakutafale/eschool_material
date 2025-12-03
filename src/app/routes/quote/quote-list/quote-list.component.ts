import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';

import { PageHeaderComponent } from '@shared';
import { QuoteService } from '../quote.service'; // Assuming QuoteService is created
import { MatIconModule } from '@angular/material/icon';
import { AddQuoteComponent } from '../add-quote/add-quote.component'; // AddQuoteComponent for adding/editing quotes
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { MatPaginator } from '@angular/material/paginator';
import { MatCard, MatCardContent, MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { ViewQuoteComponent } from '../view-quote/view-quote.component';

@Component({
  selector: 'app-quote-list',
  templateUrl: './quote-list.component.html',
  styleUrls: ['./quote-list.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatRadioModule,
    MatIconModule,
    MtxGridModule,
    PageHeaderComponent,
    MatPaginator,
    MatCardContent,
    MatCardModule, 
  ],
})
export class QuoteListComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastrService);
  private readonly quoteService = inject(QuoteService); // Inject QuoteService

  columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('Quote No'),
      field: 'quoteNo',
      sortable: true,
      minWidth: 100,
      width: '100px',
    },
    {
      header: this.translate.stream('Quote Date'),
      field: 'quoteDate',
      sortable: true,
      minWidth: 150,
      width: '100px',
    },
    {
      header: this.translate.stream('Valid Date'),
      field: 'validDate',
      sortable: true,
      minWidth: 150,
      width: '100px',
    },
    {
      header: this.translate.stream('Customer Name'),
      field: 'businessNameFor',
      sortable: true,
      minWidth: 150,
      width: '100px',

    },
    // {
    //   header: this.translate.stream('quoteStatus'),
    //   field: 'quoteStatus',
    //   minWidth: 150,
    // },
    {
      header: this.translate.stream('operation'),
      field: 'operation',
      minWidth: 140,
      width: '140px',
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
  sortField = 'quoteId';
  sortOrder = 'asc';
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
    this.loadQuoteList();
    this.isLoading = false;
  }

  loadQuoteList() {
    this.isLoading = true;
    const params = {
      page: this.page + 1,  // API expects 1-based index
      perPage: this.pageSize,
      sortField: this.sortField,
      sortOrder: this.sortOrder,
      search: this.searchTerm,
      filter: this.filter,
    };
    this.quoteService.getAllQuotesPaging(params).subscribe((res) => {
      this.list = res.data;
      this.totalRecords = res.pagination.totalItems;
      this.page = res.pagination.currentPage - 1;
      this.pageSize = res.pagination.perPage;
      this.isLoading = false;
    });

    
  }

  filterSearch() {
    this.loadQuoteList();
  }

  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
    this.loadQuoteList();
  }

  add() {
    this.router.navigate(['quote/add-quote']); // Change '/add-product' to the correct route
  }

  view(value:any) {
    const dialogRef = this.dialog.originalOpen(ViewQuoteComponent, {
      width: '800px',
      data: value,
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadQuoteList();
    });
  }

  edit(record: any) {
    console.log(record);
    this.router.navigate(['/quote/add-quote', record.quoteId], {
      state: { quote: record },
    });
  }

  delete(value: any) {
    this.quoteService.deleteQuote(value).subscribe((res) => {
      if(res.status) {
        this.toastService.success('Quote deleted successfully');
        this.loadQuoteList();
      }
    });
  }
 
  filters() {
    this.showFields = !this.showFields;  // Toggle the visibility of fields when the button is clicked
  }

  changeSelect(e: any) {
    console.log(e);
  }

  changeSort(e: any) {
    console.log(e);
  }

  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadQuoteList();
  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadQuoteList();
  }

  enableRowExpandable() {
    this.columns[0].showExpand = this.expandable;
  }
}
