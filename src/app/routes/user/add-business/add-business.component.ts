import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CommonModule,  } from '@angular/common';
import { MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { UserService } from '../user.service';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';


@Component({
  selector: 'app-add-business',
  templateUrl: './add-business.component.html',
  styleUrls: ['./add-business.component.scss'],
  standalone: true,
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    CommonModule,
    ReactiveFormsModule,
    MatSelectModule,
    MatOptionModule,
    FormsModule

  ]
})
export class AddBusinessComponent implements OnInit {
  businessForm!: FormGroup;
  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastrService);
  private readonly dialogRef = inject(MatDialogRef<AddBusinessComponent>);
  private readonly data = inject(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);

  businessCategories:any[] = [];
  tenantNames:any[] = [];
  // constructor() {}

  ngOnInit(): void {
    if (this.data) {
      this.businessForm = this.fb.group({
        businessId: [this.data.businessId],
        businessName: [this.data.businessName, [Validators.required, Validators.minLength(3)]],
        businessDesc: [this.data.businessDesc, [Validators.required, Validators.minLength(5)]],
        businessCategoryId: [this.data.businessCategoryId, [Validators.required]],
        tenantName: [this.data.tenantName, [Validators.required]]


      });
    } else {
      this.businessForm = this.fb.group({
        businessId: [''],
        businessName: ['', [Validators.required, Validators.minLength(3)]],
        businessDesc: ['', [Validators.required, Validators.minLength(5)]],
        businessCategoryId: ['', [Validators.required]],
        tenantName: ['', [Validators.required]]


      });
    }
    this.loadBusinessCategory();
    this.loadTenantName();

  }

  get businessName() {
    return this.businessForm.get('businessName');
  }

  get businessDesc() {
    return this.businessForm.get('businessDesc');
  }

  get businessCategoryId() {
    return this.businessForm.get('businessCategoryId');
  }

  get tenantName() {
    return this.businessForm.get('tenantName');
  }


  loadBusinessCategory() {
    this.userService.getAllBusinessCategory({}).subscribe(res => {
      this.businessCategories = res.data;
      console.log(this.businessCategories);
    });
  }


  loadTenantName() {
    this.userService.getAllTenantName({}).subscribe(res => {
      this.tenantNames = res.data;
      console.log(this.tenantNames);
    });
  }

  onSubmit(): void {
    if (this.businessForm.valid) {
      if (!this.data || !this.data.businessId) {
        this.userService.addBusiness(this.businessForm.value).subscribe(res => {
          if (res.status) {
            this.toastService.success('Business added successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('Business not added');
          }
        });
      } else {
        this.userService.updateBusiness(this.businessForm.value).subscribe(res => {
          if (res.status) {
            this.toastService.success('Business updated successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('Business not updated');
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
