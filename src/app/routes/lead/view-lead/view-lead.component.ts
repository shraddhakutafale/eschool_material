import { Component, Inject, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { da } from 'date-fns/locale';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { LeadService } from '../lead.service';
import { Router } from '@angular/router';
@Component({
  selector: 'app-view-lead',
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
    FormsModule,
    

  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],

  templateUrl: './view-lead.component.html',
  styleUrl: './view-lead.component.scss',
})
export class ViewLeadComponent implements OnInit {
  leadForm: any;
  constructor(
    public dialogRef: MatDialogRef<ViewLeadComponent>,
    @Inject(MAT_DIALOG_DATA) public lead: any
  ) {}
  private readonly leadService = inject(LeadService);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastrService);

  close() {
    this.dialogRef.close();
  }

  ngOnInit() {
    if (!this.lead.status) {
      this.lead.status = 'New';  // ✅ Default Status is "New" if not set
    }
  }

  updateStatus() {
    if (this.lead.status === 'FollowUp') {
      this.lead.followUpDate = new Date().toISOString().split('T')[0]; // Default to Today
    }
  }

  saveLead() {
    console.log('Saving Lead Data:', this.lead);
  
    this.leadService.updateLead({
      leadId: this.lead.leadId, // assuming leadId is required to update
      followUpDate: this.lead.followUpDate,
      status: this.lead.status,
      remark: this.lead.remark
    }).subscribe(res => {
      if (res.status) {
        this.toastService.success('Lead details updated successfully');
        this.dialogRef.close(true); 
      } else {
        this.toastService.error('Failed to update lead details');
      }
    }, err => {
      console.error('Error updating lead details:', err);
      this.toastService.error('Something went wrong');
    });
  }
  


}
