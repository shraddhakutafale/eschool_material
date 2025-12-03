import { Component, Inject, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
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
import { environment } from '@env/environment';
@Component({
  selector: 'app-view-staff',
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
  ],

      schemas: [CUSTOM_ELEMENTS_SCHEMA],

  templateUrl: './view-staff.component.html',
  styleUrl: './view-staff.component.scss'
})
export class ViewStaffComponent {
    public path: string = environment.uploadUrl;

    // staffForm: any;
    constructor(
      public dialogRef: MatDialogRef<ViewStaffComponent>,
      @Inject(MAT_DIALOG_DATA) public staff: any,
    ) {
      console.log(staff.profilePic);
    }

    close(): void {
      this.dialogRef.close();
    }
}
