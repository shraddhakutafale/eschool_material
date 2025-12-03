import { SelectionModel } from '@angular/cdk/collections';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { AuthService } from '@core';
import { SelectionService } from '@shared/services/selection.service';
import { UserService } from 'app/routes/user/user.service';
import { ToastrService } from 'ngx-toastr';
import { SurveyService } from '../survey.service';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule, MatOptionModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCheckboxModule } from '@angular/material/checkbox';

@Component({
  selector: 'app-assign-survey-user',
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
    MatCheckboxModule
  ],
  templateUrl: './assign-survey-user.component.html',
  styleUrl: './assign-survey-user.component.scss'
})
export class AssignSurveyUserComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<AssignSurveyUserComponent>);
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private surveyService = inject(SurveyService);
  private readonly toastService = inject(ToastrService);
  private readonly selectionService = inject(SelectionService);
  private data = inject(MAT_DIALOG_DATA);

  businesId: number = 0;
  users: any[] = [];
  priviousUsers: any[] = [];
  selection = new SelectionModel<any>(true, []);
loggedInUserId: any;

  constructor() {

  }

ngOnInit(): void {
  this.authService.user().subscribe(user => {
    this.loggedInUserId = user?.userId;
    this.businesId = user.businessId;
    this.loadBusinessUser(); // ⬅ Step 1
  });
}

loadBusinessUser(): void {
  const body = { businessId: this.businesId };

  this.userService.getAllBusinessUser(body).subscribe((res: any) => {
    this.users = (res.data || []).filter((user: any) => user && user.userId);
    this.loadAssignedBusinessUsers();
  });
}


loadAssignedBusinessUsers(): void {
  const body = { formId: this.data.formId };

  this.surveyService.getAssignedBusinessUsers(body).subscribe((res) => {
    const assignedUsers = res.data || [];

    // Store previous assigned users for comparison
    this.priviousUsers = assignedUsers;

    // Mark and pre-select previously assigned users
    this.users.forEach(user => {
      const assignedUser = assignedUsers.find(u => u.userId === user.userId);

      user.isAssigned = !!assignedUser;
      user.userFormMapId = assignedUser?.userFormMapId || null;

      if (user.isAssigned) {
        this.selection.select(user); // Pre-select assigned users
      }
    });
  });
}




onSubmit(): void {
  const userFormMapArray: any[] = [];

  // Add new assigned users
  this.selection.selected.forEach((user) => {
    const userId = user?.userId;
    const alreadyAssigned = this.priviousUsers.find(x => x.userId === userId);
    if (userId && !alreadyAssigned) {
      userFormMapArray.push({
        userFormMapId: '',
        formId: this.data.formId,
        userId: userId,
        isDeleted: 0,
        isActive: 1,
        createdBy: this.loggedInUserId,
      });
    }
  });

  // Remove unselected previous users
  this.priviousUsers.forEach((user) => {
    const userId = user?.userId;
    const stillSelected = this.selection.selected.some(x => x.userId === userId);
    if (userId && !stillSelected) {
      userFormMapArray.push({
        userFormMapId: user.userFormMapId,
        formId: this.data.formId,
        userId: userId,
        isDeleted: 1,
        isActive: 0,
        modifiedBy: this.loggedInUserId,
      });
    }
  });

  if (userFormMapArray.length > 0) {
    this.surveyService.assignUser(userFormMapArray).subscribe((res) => {
      this.toastService.success(res.message);
      this.dialogRef.close(true);
    });
  } else {
    this.toastService.info('No changes to save');
  }
}


  // Toggle row selection

// toggleRow(user: any): void {
//   if (user.isAssigned) return; // do nothing if already assigned

//   this.selection.toggle(user);
// }
toggleRow(user: any): void {
  if (this.selection.isSelected(user)) {
    this.selection.deselect(user); // remove from selection
  } else {
    this.selection.select(user); // add to selection
  }
}



isPreviouslyAssigned(user: any): boolean {
  return this.priviousUsers?.some(u => u.userId === user.userId);
}

  // Select or deselect all rows
  toggleAllRows(event: any) {
    if (event) {
      this.selection.select(...this.users);
    } else {
      this.selection.clear();
    }
  }

  // Check if all rows are selected
  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.users.length;
    return numSelected === numRows;
  }

  // Check if some but not all rows are selected
  isSomeSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.users.length;
    return numSelected > 0 && numSelected < numRows;
  }

  






   // Close the dialog
   onClose(): void {
     this.dialogRef.close(); // Close the dialog
   }
}
