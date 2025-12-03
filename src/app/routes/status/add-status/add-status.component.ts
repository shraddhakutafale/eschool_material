import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, Inject, inject, OnInit, Renderer2, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule, MatOptionModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@core';
import { environment } from '@env/environment';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { CropperComponent } from '@shared';
import { LoadingSpinnerComponent } from '@shared/loading-spinner/loading-spinner.component';
import { InventoryService } from 'app/routes/inventory/inventory.service';
import { AddDepartmentComponent } from 'app/routes/settings/add-department/add-department.component';
import { SettingsService } from 'app/routes/settings/settings.service';
import { MenuTypeComponent } from 'app/routes/staff/menu-type/menu-type.component';
import { StaffService } from 'app/routes/staff/staff.service';
import { ToastrService } from 'ngx-toastr';
import { Subscription, switchMap } from 'rxjs';
import { StatusService } from '../status.service';


@Component({
  selector: 'app-add-status',
  imports: [  CommonModule,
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
                  MtxDialogModule,],
  templateUrl: './add-status.component.html',
  styleUrl: './add-status.component.scss'
})
export class AddStatusComponent {

  
    statusForm: FormGroup<any>;
    
      private dialog = inject(MtxDialog);
  
      private readonly sanitizer = inject(DomSanitizer);
      @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
      private readonly settingsservice = inject(SettingsService);
        private readonly statusService = inject(StatusService);
    
      private readonly inventoryService= inject(InventoryService);
      private readonly authService = inject(AuthService);
  
      private readonly toastService = inject(ToastrService);
         private readonly el = inject(ElementRef);
    private readonly renderer = inject(Renderer2);
    // @Inject(MAT_DIALOG_DATA) public data: any;
    private readonly router = inject(Router);

     isUploading = false;
    uploadUrl = environment.uploadUrl;
    list: any[] = [];
    isLoading = true;
    totalRecords = 0;
    pageSize = 10;
    page = 0;
    sortField = 'statusId';
    sortOrder = 'desc';
    searchTerm = '';
    filter: any = {};

    stateList: any[] = [];
    districtList: any[] = [];

constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute
  ) {
    this.statusForm = this.fb.group({
      statusId: [null],
      workName: ['', Validators.required],
      funds: [''],
      workDate: ['', Validators.required],
      status: [''],
      reportPdf: [null],
      originalName: ['']
    });

    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        const statusData = history.state.statusData;
        if (statusData) {
          const pdfUrl = statusData.reportPdf
            ? this.uploadUrl + statusData.reportPdf
            : null;

          this.statusForm.patchValue({
            statusId: statusData.statusId,
            workName: statusData.workName,
            funds: statusData.funds,
            workDate: statusData.workDate,
            status: statusData.status,
            reportPdf: pdfUrl,
            originalName: statusData.originalName
          });
        }
      }
    });
  }

//   get isExistingPdf(): boolean {
//   return (
//     this.statusForm.value.reportPdf &&
//     typeof this.statusForm.value.reportPdf === 'string'
//   );
// }

get displayPdfName(): string {
  const pdf = this.statusForm.value.reportPdf;

  // EDIT MODE → pdf is string (URL) → show originalName
  if (typeof pdf === 'string') {
    return this.statusForm.value.originalName || pdf.split('/').pop() || '';
  }

  // NEW UPLOAD → pdf is File
  if (pdf instanceof File) {
    return pdf.name;
  }

  return '';
}


onPdfSelect(event: any) {
  const file = event.target.files[0];
  if (file) {
    this.statusForm.patchValue({ reportPdf: file });
  }
}

get pdfFileName(): string {
  const pdf = this.statusForm.value.reportPdf;

  if (!pdf) return '';

  // If editing (string) → show originalName
  if (typeof pdf === 'string') {
    return this.statusForm.value.originalName || 'Uploaded File';
  }

  // If selecting new file → show selected file name
  if (pdf instanceof File) {
    return pdf.name;
  }

  return '';
}




createForm(status: any = {}): void {
  this.statusForm = this.fb.group({
    statusId: [status.statusId || null],
    workName: [status.workName || '', Validators.required],
    funds: [status.funds || ''],
    workDate: [status.workDate || '', Validators.required],
    status: [status.status || ''],
    reportPdf: [null]
  });
}



addStatus(): void {
  this.statusForm.markAllAsTouched();
  if (!this.statusForm.valid) return;

  const formData = new FormData();

  Object.keys(this.statusForm.value).forEach(key => {
    const value = this.statusForm.value[key];

    if (key === 'reportPdf' && value instanceof File) {
      formData.append(key, value);
    } else {
      formData.append(key, value ?? '');
    }
  });

  const isUpdate = !!this.statusForm.value.statusId;

  const request$ = isUpdate
    ? this.statusService.update(formData)    // Correct function
    : this.statusService.addStatus(formData);

  this.isUploading = true;

  request$.subscribe({
    next: (res: any) => {
      this.isUploading = false;

      if (res.status) {
        this.toastService.success(isUpdate ? 'Status updated successfully' : 'Status added successfully');
        this.router.navigate(['status/status']);
      } else {
        this.toastService.error(res.message || 'Operation failed');
      }
    },
    error: (err) => {
      this.isUploading = false;
      this.toastService.error('Server error. Please try again.');
      console.error('Save error:', err);
    }
  });
}

// onPdfSelect(event: any) {
//   const file = event.target.files[0];
//   if (file) {
//     this.statusForm.patchValue({
//       reportPdf: file,
//       originalName: file.name  // ✔ store name
//     });
//   }
// }










  

}
