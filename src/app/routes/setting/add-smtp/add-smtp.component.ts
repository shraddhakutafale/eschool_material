import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { SettingService } from '../setting.service';

@Component({
  selector: 'app-add-smtp',
  templateUrl: './add-smtp.component.html',
  styleUrls: ['./add-smtp.component.scss'],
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
export class AddSmtpComponent implements OnInit {
  smtpForm!: FormGroup;
  private readonly settingService = inject(SettingService);
  private readonly toastService = inject(ToastrService);
  private readonly dialogRef = inject(MatDialogRef<AddSmtpComponent>);
  private readonly data = inject(MAT_DIALOG_DATA);

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    // Initialize form based on whether we are editing or adding an SMTP configuration
    if (this.data) {
      this.smtpForm = this.fb.group({
        smtpId: [this.data.smtpId],

        protocol: [this.data.protocol, [Validators.required]],
        smtpHost: [this.data.smtpHost, [Validators.required]],
        smtpPort: [this.data.smtpPort, [Validators.required]],
        fromMail: [this.data.fromMail, [Validators.required, Validators.email]],
        smtpUser: [this.data.smtpUser],
        smtpPass: [this.data.smtpPass],
        updUserId: [this.data.updUserId],
        updDatetime: [this.data.updDatetime],
      });
    } else {
      // Initialize form for adding a new SMTP configuration
      this.smtpForm = this.fb.group({
        smtpId: [''],
        protocol: ['', [Validators.required]],
        smtpHost: ['', [Validators.required]],
        smtpPort: ['', [Validators.required]],
        fromMail: ['', [Validators.required, Validators.email]],
        smtpUser: [''],
        smtpPass: [''],
        updUserId: [''],
        updDatetime: [''],
      });
    }
  }
    onSubmit(): void {
    if (this.smtpForm.valid) {
      if (!this.data || !this.data.protocol) {
        // Add new SMTP configuration
        this.settingService.addSmtp(this.smtpForm.value).subscribe(res => {
          if (res.status) {
            this.toastService.success('SMTP Configuration added successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('Failed to add SMTP Configuration');
          }
        });
      } else {
        // Update existing SMTP configuration
        this.settingService.updateSmtp(this.smtpForm.value).subscribe(res => {
          if (res.status) {
            this.toastService.success('SMTP Configuration updated successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('Failed to update SMTP Configuration');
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
