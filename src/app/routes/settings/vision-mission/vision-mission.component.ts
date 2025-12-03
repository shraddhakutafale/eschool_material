import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { SettingsService } from '../settings.service';
import { AuthService } from '@core';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatRadioModule } from '@angular/material/radio';
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '@shared';
import { MatCardModule } from '@angular/material/card';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-vision-mission',
  imports: [CommonModule,
        FormsModule,
        MatButtonModule,
        MatCheckboxModule,
        MatRadioModule,
        MatIconModule,
        MtxGridModule,
        PageHeaderComponent,
        MatPaginatorModule,
        MatCardModule,
        MatSelectModule],
  templateUrl: './vision-mission.component.html',
  styleUrl: './vision-mission.component.scss'
})
export class VisionMissionComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly toastservice = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly settingsService = inject(SettingsService); 
  private readonly authService = inject(AuthService);
  
  
    columns: MtxGridColumn[] = [
      {
        header: this.translate.stream('Type'),
        field: 'type',
        sortable: true,
        minWidth: 150,
        width: '150px',
      },
      {
        header: this.translate.stream('Title'),
        field: 'title',
        sortable: true,
        minWidth: 100,
        width: '200px',
      },
      {
        header: this.translate.stream('Description'),
        field: 'description',
        sortable: true,
        minWidth: 170,
        width: '170px',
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
    businessId: number = 0;
    businessSub!: Subscription;
    totalRecords = 0;
    pageSize = 10;
    page = 0;
    sortField = 'visionMissionId';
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
  this.authService.user().subscribe(user => {
    this.businessId = user?.businessId || 0;

    if (this.businessId) {
      this.loadList();
    } else {
      this.toastservice.error('Business ID not found for the current user');
    }

    this.isLoading = false;
  });
}
  
   loadList() {
    this.isLoading = true;

  const params = {
    page: this.page + 1, // Backend is 1-indexed
    perPage: this.pageSize,
    sortField: this.sortField,
    sortOrder: this.sortOrder,
    search: this.searchTerm,
    filter: this.filter,
    businessId: this.businessId
  };

  this.settingsService.getAllVisionMissionPaging(params).subscribe({
    next: (res) => {
      this.list = res?.data || [];
      this.totalRecords = res?.pagination?.totalItems || 0;
      this.page = (res?.pagination?.currentPage || 1) - 1;
      this.pageSize = res?.pagination?.perPage || 10;
      this.isLoading = false;
    },
    error: (err) => {
      console.error('Failed to load ', err);
      this.toastservice.error('Failed to load');
      this.isLoading = false;
    }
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
        // Custom date range: do nothing, user will select dates
  
      } else {
        this.filter.startDate = '';
        this.filter.endDate = '';
      }
  
      // Call method to update the data based on the selected filter
      this.loadList();
    }
  
  
    filterSearch() {
      this.loadList();
    }
  
    clearFilter() {
      this.searchTerm = '';
      this.filter = {};
      this.loadList();
    }
  
    add() {
      this.router.navigate(['settings/add-vision-mission']); 
    }
  
    filters() {
      this.showFields = !this.showFields;  
    }
  
    edit(record: any) {
      console.log(record);
      this.router.navigate(['/link/add-link', record.linkId], {
        state: { link: record },
      });
    }
  
  
    view(value: any) {
  
    }
    delete(value: any) {
      this.settingsService.deleteVision(value).subscribe((res) => {
        if (res.status) {
          this.toastservice.success('Vision deleted successfully');
          this.loadList();
        } else {
          this.toastservice.error('Failed to delete Vision');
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
      this.loadList();
    }
  
    changePage(e: any) {
      console.log(e);
      this.pageSize = e.pageSize;
      this.page = e.pageIndex;
      this.loadList();
    }
  
    changePageSize(e: any) {
      console.log(e);
      this.pageSize = e.pageSize;
      this.page = e.pageIndex;
      this.loadList();
    }
  
  
  


}
