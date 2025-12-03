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
import { PageHeaderComponent } from '@shared';
import { ToastrService } from 'ngx-toastr';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { SlideService } from '../slide.service';
import { AddSlideComponent } from '../add-slide/add-slide.component';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import {Router } from '@angular/router';
import { environment } from '@env/environment';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core/authentication/auth.service';


@Component({
  selector: 'app-slide-list',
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
        MatSlideToggleModule
  ],
  templateUrl: './slide-list.component.html',
  styleUrl: './slide-list.component.scss'
})
export class SlideListComponent implements OnInit {
private readonly translate = inject(TranslateService);
    private readonly dialog = inject(MtxDialog);
    private readonly slideService = inject(SlideService);
    private readonly toastservices = inject(ToastrService);
    private readonly businessContext = inject(BusinessContextService);
    private readonly authService = inject(AuthService);


    private readonly router = inject(Router);
    public path: string = environment.uploadUrl;



    slides: any[] = [];
    isLoading = true;
    businessId: number = 0;
    businessSub!: Subscription;



  ngOnInit() {
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
      this.loadListSlide();
    });
  }

    loadListSlide() {
      this.slideService.getAllSlide().subscribe((res) => {
        const params = {
        businessId: parseInt(this.businessId as any, 10) || 0

        };
        this.slides = res.data;
      });
    }




  add() {
    this.router.navigate(['slide/add-slide']); // Change '/add-product' to the correct route
  }


 edit(record: any) {
  console.log(record);
  this.router.navigate(['/slide/add-slide', record.slideId], {
    state: { slide: record },
  });
}



    delete(record: any) {
      this.slideService.deleteSlide(record).subscribe(() => {
        this. toastservices.success('Slide deleted successfully');
        this.loadListSlide();
      });
    }


    changeSelect(e: any) {
      console.log(e);
    }

    changeSort(e: any) {
      console.log(e);
    }

}
