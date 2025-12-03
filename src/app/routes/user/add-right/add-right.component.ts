import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { UserService } from '../user.service';  // Assuming UserService handles API calls

@Component({
  selector: 'app-add-right',
  templateUrl: './add-right.component.html',
  styleUrls: ['./add-right.component.scss'],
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
export class AddRightComponent implements OnInit {
  rightForm!: FormGroup;
  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastrService);
  private readonly dialogRef = inject(MatDialogRef<AddRightComponent>);
  private readonly data = inject(MAT_DIALOG_DATA);

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    if (this.data) {
      this.rightForm = this.fb.group({
        rightId: [this.data.rightId],
        rightName: [this.data.rightName, [Validators.required, Validators.minLength(3)]],
        rightLabel: [this.data.rightLabel, [Validators.required]],
        iconUrl: [this.data.iconUrl, [Validators.required]],
        route: [this.data.route, [Validators.required]]
      });
    } else {
      this.rightForm = this.fb.group({
        rightId: [''],
        rightName: ['', [Validators.required, Validators.minLength(3)]],
        rightLabel: ['', [Validators.required]],
        iconUrl: ['', [Validators.required]],
        route: ['', [Validators.required]]
      });
    }
  }

  get rightName() {
    return this.rightForm.get('rightName');
  }

  get rightLabel() {
    return this.rightForm.get('rightLabel');
  }

  get iconUrl() {
    return this.rightForm.get('iconUrl');
  }

  get route() {
    return this.rightForm.get('route');
  }

  onSubmit(): void {
    if (this.rightForm.valid) {
      if (!this.data || !this.data.rightId) {
        this.userService.addRight(this.rightForm.value).subscribe(res => {
          if (res.status) {
            this.toastService.success('Right added successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('Right not added');
          }
        });
      } else {
        this.userService.updateRight(this.rightForm.value).subscribe(res => {
          if (res.status) {
            this.toastService.success('Right updated successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('Right not updated');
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
