import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { SettingService } from '../setting.service';

@Component({
  selector: 'app-add-firebase',
  templateUrl: './add-firebase.component.html',
  styleUrls: ['./add-firebase.component.scss'],
  standalone: true,
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    CommonModule,
    ReactiveFormsModule
  ]
})
export class AddFirebaseComponent implements OnInit {
  firebaseForm!: FormGroup;
  private readonly settingService = inject(SettingService);
  private readonly toastService = inject(ToastrService);
  private readonly dialogRef = inject(MatDialogRef<AddFirebaseComponent>);
  private readonly data = inject(MAT_DIALOG_DATA);

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    if (this.data) {
      this.firebaseForm = this.fb.group({
        firebaseId: [this.data.firebaseId],
        firebaseName: [this.data.firebaseName, [Validators.required]],
        apiKey: [this.data.apiKey, [Validators.required]],
        authDomain: [this.data.authDomain],
        projectId: [this.data.projectId],
        storageBucket: [this.data.storageBucket],
        messagingSenderId: [this.data.messagingSenderId],
        appId: [this.data.appId],
        businessId: [this.data.businessId]
      });
    } else {
      this.firebaseForm = this.fb.group({

        firebaseId: [''],
        firebaseName: ['', [Validators.required]],
        apiKey: ['', [Validators.required]],
        authDomain: [''],
        projectId: [''],
        storageBucket: [''],
        messagingSenderId: [''],
        appId: [''],
        businessId: ['']
      });
    }
  }

  onSubmit(): void {
    if (this.firebaseForm.valid) {
      if (!this.data || !this.data.firebaseName) {
        this.settingService.addFirebase(this.firebaseForm.value).subscribe(res => {
          if (res.status) {
            this.toastService.success('Firebase Configuration added successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('Failed to add Firebase Configuration');
          }
        });
      } else {
        this.settingService.updateFirebase(this.firebaseForm.value).subscribe(res => {
          if (res.status) {
            this.toastService.success('Firebase Configuration updated successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('Failed to update Firebase Configuration');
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
