import { CommonModule } from '@angular/common';
import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { ImportExcelsService } from './import-excels.service';
import { AuthService } from '@core';
import { ToastrService } from 'ngx-toastr';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-import-excels',
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatButtonModule],
  templateUrl: './import-excels.component.html',
  styleUrl: './import-excels.component.scss'
})

export class ImportExcelsComponent {
  private dialogRef = inject(MatDialogRef<ImportExcelsComponent>);
  private fb = inject(FormBuilder);
  private importExcelService = inject(ImportExcelsService);
  private toastr = inject(ToastrService);
  private authService = inject(AuthService);

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  excelForm: FormGroup;
  excelData: any[] = [];
  uploading = false;
  businessId: any;

  constructor() {
    this.excelForm = this.fb.group({});
  }

  ngOnInit(): void {
    this.authService.user().subscribe(user => {
      this.businessId = user?.businessId || 0;
    });
  }

  onFileChange(event: any) {
  const target: DataTransfer = <DataTransfer>event.target;
  const reader: FileReader = new FileReader();

  reader.onload = (e: any) => {
    const bstr: string = e.target.result;
    const wb: XLSX.WorkBook = XLSX.read(bstr, { type: 'binary' });

    const allData: any[] = [];

    wb.SheetNames.forEach(sheetName => {
      const ws: XLSX.WorkSheet = wb.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(ws, { defval: '' });

      const rows = data.map(row => ({
        fullName: row['Full Name']?.toString().trim() || '',
        gender: row['Gender'] || '-',
        dob: (() => {
  const val = row['Date of Birth'];
  if (!val) return '';

  // Excel serial number → JS Date
  if (!isNaN(val)) {
    const excelDate = Number(val);
    const jsDate = new Date(Date.UTC(0, 0, excelDate - 1)); // workaround
    jsDate.setUTCDate(jsDate.getUTCDate() - 1); // adjust
    const yyyy = jsDate.getFullYear();
    const mm = String(jsDate.getMonth() + 1).padStart(2, '0');
    const dd = String(jsDate.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  // Already a string
  if (typeof val === 'string' && val.includes('-')) {
    const parts = val.split('-'); // dd-MM-yyyy
    if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }

  return val; // fallback
})(),

        age: row['Age'] || '',
        mobileNo: row['Mobile No']?.toString().trim() || '',
        email: row['Email'] || '-',
        address: row['Address'] || '-',
        villageTown: row['Village/Town'] || '-',
        talukaBlock: row['Taluka/Block'] || '-',
        district: row['District'] || '-',
        state: row['State'] || '-',
        pincode: row['Pincode'] || '-',
        voterIdNo: row['Voter ID'] || '-',
        wardBoothNo: row['Ward/Booth No'] || '-',
        serialNo: row['Serial No'] || '-',
        assemblyNo: row['Assembly No'] || '-',
        aadharNo: row['Aadhar No'] || '-',
        voterCategory: row['Voter Category'] || '-',
        voterSubCategory: row['Voter Sub Category'] || '-',
        locationCoord: row['Location Coordinates'] || '-',
        businessId: this.businessId
      }));

      allData.push(...rows);
    });

    this.excelData = allData;
    console.log('Parsed Excel Data:', this.excelData);
  };

  reader.readAsBinaryString(target.files[0]);
}

import() {
  if (!this.excelData.length) {
    this.toastr.warning('No data to import');
    return;
  }

  // Filter out rows missing mandatory fields
  const validData = this.excelData.filter(row => row.fullName && row.mobileNo && row.dob);

  if (!validData.length) {
    this.toastr.error('No valid rows to import. Ensure Full Name, Mobile No, and DOB are filled.');
    return;
  }

  this.uploading = true;

  this.importExcelService.importExcel(validData).subscribe({
    next: (res: any) => {
      if (res && res.success) {
        this.toastr.success(res.message || 'Data imported successfully');
        this.dialogRef.close(true); // close popup and notify parent
      } else {
        this.toastr.error(res.message || 'Import failed');
      }
    },
    error: (err) => {
      console.error('Excel import error:', err);
      this.toastr.error('Unexpected server error');
    },
    complete: () => {
      this.uploading = false;
      this.excelData = [];
      if (this.fileInput) this.fileInput.nativeElement.value = '';
    }
  });
}




//  import() {
//   if (!this.excelData.length) {
//     this.toastr.warning('No data to import');
//     return;
//   }

//   this.uploading = true;

//   this.importExcelService.importExcel(this.excelData).subscribe({
//     next: (res: any) => {
//       if (res && res.success) {
//         this.toastr.success(res.message || 'Data imported successfully');
//         this.dialogRef.close(true); // close popup and notify parent

//         // Optional: refresh list directly if this component has access
//         // this.loadDataList(); 
//       } else {
//         this.toastr.error(res.message || 'Import failed');
//       }
//     },
//     error: (err) => {
//       console.error('Excel import error:', err);
//       this.toastr.error('Unexpected server error');
//     },
//     complete: () => {
//       this.uploading = false;
//       this.excelData = [];
//       if (this.fileInput) this.fileInput.nativeElement.value = '';
//     }
//   });
// }

  close() {
    this.dialogRef.close();
  }
}
