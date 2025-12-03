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
  selector: 'app-view-event',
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
  templateUrl: './view-event.component.html',
  styleUrl: './view-event.component.scss'
})
export class ViewEventComponent implements OnInit {
    public path: string = environment.uploadUrl;
    showFullDesc = false;
    eventShortDesc: string = '';

    constructor(
      public dialogRef: MatDialogRef<ViewEventComponent>,
      @Inject(MAT_DIALOG_DATA) public event: any,
    ) {
      console.log(event.profilePic);
    }

    close(): void {
      this.dialogRef.close();
    }


    ngOnInit() {
      this.eventShortDesc = this.stripHtmlTags(this.event.eventDesc).slice(0, 300);
    }

    toggleDescription() {
      this.showFullDesc = !this.showFullDesc;
    }

    stripHtmlTags(html: string): string {
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = html;
      return tempDiv.textContent || tempDiv.innerText || '';
    }
}
