import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { TranslateService } from '@ngx-translate/core';
import { MatIconModule } from '@angular/material/icon';
import { LocalStorageService, PageHeaderComponent } from '@shared';
import { ToastrService } from 'ngx-toastr';
import { BusinessService } from '../business.service';
import { AddBusinessComponent } from '../add-business/add-business.component';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-student-list',
  imports: [
    CommonModule,
    MatDialogModule,
    FormsModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatOptionModule,
    MatCardModule,
    PageHeaderComponent
  ],
  templateUrl: './list-business.component.html',
  styleUrl: './list-business.component.scss'
})
export class listBusinessComponent implements OnInit {
    private readonly translate = inject(TranslateService);
    private readonly dialog = inject(MtxDialog);
    private readonly businessService = inject(BusinessService);
    private readonly toastservices = inject(ToastrService);
    private readonly localStorageService = inject(LocalStorageService);

    businesses: any[] = [];
    isLoading = true;


    ngOnInit() {
      this.loadListBusiness();
      this.isLoading = false;

    }

    loadListBusiness() {
      this.businessService.getAllBusinessByUser().subscribe((res: any) => {
        this.businesses = res.data;
      });
    }

    selectBusiness(business: any) {
      console.log(business);
      this.localStorageService.set('business', business);
    }

    add() {
      const dialogRef = this.dialog.originalOpen(AddBusinessComponent, {
        width: '800px',
        data: {},
      });

      dialogRef.afterClosed().subscribe((updatedBusiness) => {
        this.loadListBusiness();
      });
    }

    edit(value: any) {
      const dialogRef = this.dialog.originalOpen(AddBusinessComponent, {
        width: '800px',
        data: value,
      });

      dialogRef.afterClosed().subscribe((updatedBusiness) => {
        this.loadListBusiness();
      });
    }

    delete(record: any) {
      this.businessService.deletebusiness(record).subscribe(() => {
        this.loadListBusiness();
      });
    }


    changeSelect(e: any) {
      console.log(e);
    }

    changeSort(e: any) {
      console.log(e);
    }
}
