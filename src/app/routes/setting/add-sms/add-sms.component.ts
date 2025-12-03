import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { CommonModule } from '@angular/common';
import { MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { SettingService } from '../setting.service';

@Component({
  selector: 'app-add-sms',
  templateUrl: './add-sms.component.html',
  styleUrls: ['./add-sms.component.scss'],
  standalone: true,
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    CommonModule,
    ReactiveFormsModule
  ]
})
export class AddSmsComponent implements OnInit {
  smsForm!: FormGroup;
  private readonly settingService = inject(SettingService);
  private readonly toastService = inject(ToastrService);
  private readonly dialogRef = inject(MatDialogRef<AddSmsComponent>);
  private readonly data = inject(MAT_DIALOG_DATA);

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    // Initialize form based on whether we are editing or adding an SMS configuration
    if (this.data) {
      this.smsForm = this.fb.group({
        smsConfigId: [this.data.smsConfigId],
        templateId: [this.data.templateId, [Validators.required]],
        smsGatewayUrl: [this.data.smsGatewayUrl, [Validators.required]],
        authkey: [this.data.authkey],
        apiElement: [this.data.apiElement],
        updUserId: [this.data.updUserId],
        updDatetime: [this.data.updDatetime],
      });
    } else {
      // Initialize form for adding a new SMS configuration
      this.smsForm = this.fb.group({
        smsConfigId: [''],

        templateId: ['', [Validators.required]],
        smsGatewayUrl: ['', [Validators.required]],
        authkey: [''],
        apiElement: [''],
        updUserId: [''],
        updDatetime: [''],
      });
    }
  }
  onSubmit(): void {
    if (this.smsForm.valid) {
      if (!this.data || !this.data.templateId) {
        // Add new SMS configuration
        this.settingService.addSms(this.smsForm.value).subscribe(res => {
          if (res.status) {
            this.toastService.success('SMS Configuration added successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('Failed to add SMS Configuration');
          }
        });
      } else {
        // Update existing SMS configuration
        this.settingService.updateSms(this.smsForm.value).subscribe(res => {
          if (res.status) {
            this.toastService.success('SMS Configuration updated successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('Failed to update SMS Configuration');
          }
        });
      }
    } else {
      console.log('Form is invalid');
    }
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
