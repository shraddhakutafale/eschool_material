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
  selector: 'app-view-blog',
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

  templateUrl: './view-blog.component.html',
  styleUrl: './view-blog.component.scss'
})
export class ViewBlogComponent implements OnInit  {
 public path: string = environment.uploadUrl;
  showFullDesc = false;
    blogShortDesc: string = '';


    constructor(
      public dialogRef: MatDialogRef<ViewBlogComponent>,
      @Inject(MAT_DIALOG_DATA) public blog: any,
    ) {
      console.log(blog.profilePic);
    }

    close(): void {
      this.dialogRef.close();
    }


    ngOnInit() {
      this.blogShortDesc = this.stripHtmlTags(this.blog.description).slice(0, 300);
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
