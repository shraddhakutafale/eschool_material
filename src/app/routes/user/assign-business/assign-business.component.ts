import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Form, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { UserService } from '../user.service';

@Component({
  selector: 'app-assign-business',
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    CommonModule,
    ReactiveFormsModule,
    MatSelectModule,
    MatOptionModule
  ],
  templateUrl: './assign-business.component.html',
  styleUrl: './assign-business.component.scss'
})
export class AssignBusinessComponent implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<AssignBusinessComponent>);
  private readonly userService = inject(UserService);
  private readonly data = inject(MAT_DIALOG_DATA);
  assignBusinessForm!: FormGroup;
  businesses: any[] = [];

  constructor() {
    this.assignBusinessForm = this.fb.group({
      businessId: ['',[Validators.required]],
      userId: ['']
    });
  }

  ngOnInit(): void {
    this.loadBusinesses();
  }

  loadBusinesses() {
    // Implement loadBusinesses
    this.userService.getAllBusiness({}).subscribe((res: any) => {
      this.businesses = res.data;
    });
  }

  onSubmit(): void {
    // Implement onSubmit
    console.log(this.assignBusinessForm.value);
    console.log(this.data);
    const userBusinesses: any[] = [];
    this.data.forEach((element: any) => {
      userBusinesses.push({
        businessId: this.assignBusinessForm.value.businessId,
        userId: element.userId,
        roleId: 2,
      });
    });
    this.userService.assignBusiness(userBusinesses).subscribe((res: any) => {
      this.dialogRef.close(res);
    });

  }
}
