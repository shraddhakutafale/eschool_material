import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  Renderer2,
  AfterViewInit,
  inject,
  ViewChild,
  Inject,
  OnInit,
} from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule, MatOptionModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { CropperComponent } from '@shared';

import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, Router } from '@angular/router';
import { LeadService } from '../lead.service';
import { CourseService } from 'app/routes/course/course.service';
import { ServiceService } from 'app/routes/service/service.service';
import { ProductService } from 'app/routes/product/product.service';
import { Subscription } from 'rxjs';
import { BusinessContextService } from 'app/routes/business-context.service';
import { AuthService } from '@core';

@Component({
  selector: 'app-add-lead',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatCardModule,
    MatOptionModule,
    MatIconModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    ReactiveFormsModule,
    MatTooltipModule,
    MatCardModule,
    MtxDialogModule,
  ],
  templateUrl: './add-lead.component.html',
  styleUrls: ['./add-lead.component.scss'],
})
export class AddLeadComponent implements OnInit {

  private readonly courseService = inject(CourseService);
  private readonly businessContext = inject(BusinessContextService);

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  leadImages: any[] = [];
  coverImage: string | null = null;
  private readonly leadService = inject(LeadService);
  lead: any = {};
  itemId: string | null = null;
  private readonly toastService = inject(ToastrService);
  private readonly authService = inject(AuthService);
  
  private fb = inject(FormBuilder);
  imageChangedEvent: Event | null = null;
  croppedImage = '';
  leadForm: FormGroup<any>;

  @Inject(MAT_DIALOG_DATA) public data: any;
  private readonly router = inject(Router);

  businessId: number = 0;
  businessSub!: Subscription;

  leadSourceCategoryIdLabel = 'Source Value'; // Default label
  interestedCategoryLabel = 'Interested Category Value';
  courses: any[] = [];
  leadSources: any[] = [];
  leadSourceValue: any[] = [];

  leadInterests: any[] = [];
  isLoading = false;
  errorMessage = '';
  totalFee: number = 0;

  constructor() {
   this.createForm();
       this.loadAllLeadInterest();
        this.loadLeadSources();
        this.loadLeadSourceValue();

        const lead = history.state.lead;

        // Check if the staff is available in the state
        if (lead) {
          console.log('Editing staff with data:', lead);
          this.lead = lead;
          this.leadForm.patchValue({
            leadId: lead.leadId,
            fName: lead.fName,
            lName: lead.lName,
            companyName: lead.companyName,
            inquiryNo: lead.inquiryNo,
            projectType: lead.projectType,
            location: lead.location,
            address: lead.address,
            primaryMobileNo: lead.primaryMobileNo,
            secondaryMobileNo: lead.secondaryMobileNo,
            whatsAppNo: lead.whatsAppNo,
            email: lead.email,
            leadSourceId: lead.leadSourceId,
            leadSourceName: lead.leadSourceName,
            leadSourceValue: lead.leadSourceValue,
            requirementDetails: lead.requirementDetails,
            businessId: lead.businessId,
          });
          if(lead.leadInterestedId){
            this.loadAllItem(lead.leadInterestedId);
            if (lead.leadInterestedIdValue) {
              this.leadForm.patchValue({
                leadInterestedId: lead.leadInterestedId,
                leadInterestedIdValue: lead.leadInterestedIdValue.split(','),
              });
            }
          }
        }
      

  }

  createForm(lead: any = {}): void {
    this.leadForm = this.fb.group({
      leadId: [lead.leadId],
      fName: [lead.fName, [Validators.required]],
      lName: [lead.lName, [Validators.required]],
      companyName:[lead.companyName],
      inquiryNo: [lead.inquiryNo],
      projectType: [lead.projectType],
      location: [lead.location],
      address: [lead.address],
      primaryMobileNo: [lead.primaryMobileNo, [Validators.required]],
      secondaryMobileNo: [lead.secondaryMobileNo],
      whatsAppNo: [lead.whatsAppNo],
      email: [lead.email],
      leadInterestedId: [lead.leadInterestedId, [Validators.required]],
      leadInterestedIdValue: [lead.leadInterestedIdValue, [Validators.required]],
      leadSourceId: [lead.leadSourceId],
      leadSourceName: [lead.leadSourceName],
      leadSourceValue: [lead.leadSourceValue],
      requirementDetails: [lead.requirementDetails],
      status:['New'],
      businessId: [lead.businessId],
    });
  }

  ngOnInit() {
        this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;
        });

  }

  updateCategoryLabel(event: any) {
    console.log(event);
    const selectedCategory = event.value;
    this.leadInterests.forEach((interest) => {
      console.log('Interest:', interest);
      console.log('Selected Category:', selectedCategory);
      if (interest.leadInterestedId === selectedCategory) {
        this.interestedCategoryLabel = interest.leadInterestedName;
        this.loadAllItem(interest.leadInterestedId);
      }
    });

    // Update label dynamically

  }

  loadAllItem(leadInterestedId: any) {
    this.isLoading = true;
    this.leadService.getAllItemByItemTypeId(leadInterestedId).subscribe(
      data => {
        console.log('Courses:', data);
        this.courses = data.data;
        this.isLoading = false;
      },
      error => {
        this.errorMessage = 'Failed to load courses';
        this.isLoading = false;
      }
    );
  }

  loadAllLeadInterest() {
    this.isLoading = true;
    this.leadService.getAllLeadInterest().subscribe(
      data => {
        console.log('Lead Interest:', data);
        this.leadInterests = data.data;
        this.isLoading = false;
      },
      error => {
        this.errorMessage = 'Failed to load lead interest';
        this.isLoading = false;
      }
    );
  }

  loadLeadSources() {
    this.isLoading = true;
    this.leadService.getAllLeadSource().subscribe(
      data => {
        console.log('Lead Sources:', data);
        this.leadSources = data.data;
        console.log(this.leadSources);
        this.isLoading = false;
      },
      error => {
        this.errorMessage = 'Failed to load lead sources';
        this.isLoading = false;
      }
    );
  }

   loadLeadSourceValue() {
    this.isLoading = true;
    this.leadService.getAllLeadSourceValue().subscribe(
      data => {
        console.log('Lead Sources:', data);
        this.leadSourceValue = data.data;
        console.log(this.leadSourceValue);
        this.isLoading = false;
      },
      error => {
        this.errorMessage = 'Failed to load lead sources';
        this.isLoading = false;
      }
    );
  }

  onSelectionChange(event: any) {
    console.log(event);
    const courseArray = event.value;
  }



  addLead(): void {
    this.leadForm.markAllAsTouched();
    console.log(this.leadForm.value);
    if (this.leadForm.valid) {
      // Check if serviceId exists to decide whether to update or add
      if (this.leadForm.value.leadId) {

        // Update existing service
        this.leadForm.value.leadInterestedIdValue = this.leadForm.value.leadInterestedIdValue.join(',');
        this.leadForm.value.businessId = parseInt(this.businessId as any, 10) || 0;
        this.leadService.updateLead(this.leadForm.value).subscribe(res => {
          if (res.status) {
            this.toastService.success('lead updated successfully');
            this.router.navigate(['/lead-list']); // Redirect after success
          } else {
            this.toastService.error('lead not updated');
          }
        });
      } else {
        // Add new service
        this.leadForm.value.leadInterestedIdValue = this.leadForm.value.leadInterestedIdValue.join(',');
        this.leadForm.value.businessId = parseInt(this.businessId as any, 10) || 0;
        this.leadService.addLead(this.leadForm.value).subscribe(res => {
          if (res.status) {
            this.toastService.success('lead added successfully');
            this.router.navigate(['/lead/lead-list']); // Redirect after success
          } else {
            this.toastService.error('lead not added');
          }
        });
      }
    } else {
      console.log('Form is invalid');
    }
  }
}

