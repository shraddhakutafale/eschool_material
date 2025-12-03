import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { environment } from '@env/environment';

@Component({
  selector: 'app-view-candidate',
  imports: [CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule
  ],
  templateUrl: './view-candidate.component.html',
  styleUrl: './view-candidate.component.scss'
})
export class ViewCandidateComponent {
     public path: string = environment.uploadUrl;
   

  constructor(
    public dialogRef: MatDialogRef<ViewCandidateComponent>,
    @Inject(MAT_DIALOG_DATA) public candidate: any
  ) {}

  ngOnInit() {
    // Ensure default values to avoid undefined errors
    this.candidate.photo = this.candidate.photo || '';
    this.candidate.fullName = this.candidate.fullName || '';
    this.candidate.gender = this.candidate.gender || '';
    this.candidate.email = this.candidate.email || '';
    this.candidate.mobileNo = this.candidate.mobileNo || '';
    this.candidate.address = this.candidate.address || '';
    this.candidate.dob = this.candidate.dob || '';
    this.candidate.age = this.candidate.age || '';
    this.candidate.adharNo = this.candidate.adharNo || '';
    this.candidate.createdDate = this.candidate.createdDate || '';
  }

  close(): void {
    this.dialogRef.close();
  }
}
