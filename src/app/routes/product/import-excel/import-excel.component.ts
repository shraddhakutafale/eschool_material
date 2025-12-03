import { CommonModule } from '@angular/common';
import { Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { ImportexcelService } from '../importexcel.service';
import { ToastrService } from 'ngx-toastr';
import * as XLSX from 'xlsx';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '@core';

@Component({
  selector: 'app-import-excel',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatButtonModule],
  templateUrl: './import-excel.component.html',
  styleUrls: ['./import-excel.component.scss']
})
export class ImportExcelComponent implements OnInit {
  private dialogRef = inject(MatDialogRef<ImportExcelComponent>);
  private fb = inject(FormBuilder);
  private importexcelService = inject(ImportexcelService);
  private toastr = inject(ToastrService);
  private authService=inject(AuthService)

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  excelForm: FormGroup;
  excelData: any[] = [];
  uploading: boolean = false;
  businessId: any;

  constructor() {
    this.excelForm = this.fb.group({});
  }
  ngOnInit(): void {
        this.authService.user().subscribe(user => {
      this.businessId = user?.businessId || 0;

      // // If editing an existing product, pre-fill the businessId
      // if (this.excelData && !this.excelData.get('businessId')?.value) {
      //   this.excelData.patchValue({ businessId: this.businessId });
      // }

      console.log('Loaded businessId:', this.businessId);
    });
  }

//  onFileChange(event: any) {
//   const target: DataTransfer = <DataTransfer>(event.target);
//   const reader: FileReader = new FileReader();

//   reader.onload = (e: any) => {
//     const bstr: string = e.target.result;
//     const wb: XLSX.WorkBook = XLSX.read(bstr, { type: 'binary' });
//     const wsname: string = wb.SheetNames[0];
//     const ws: XLSX.WorkSheet = wb.Sheets[wsname];
//     const data = XLSX.utils.sheet_to_json(ws, { defval: '' });

//     // Keep convertExcelDate function in case you need it for future date fields
//     const convertExcelDate = (excelDate: any): string => {
//       if (typeof excelDate === 'number') {
//         const date = new Date((excelDate - 25569) * 86400 * 1000);
//         return date.toISOString().split('T')[0]; // Returns 'YYYY-MM-DD'
//       } else if (typeof excelDate === 'string') {
//         const parsedDate = new Date(excelDate);
//         if (!isNaN(parsedDate.getTime())) {
//           return parsedDate.toISOString().split('T')[0]; // Normalize to 'YYYY-MM-DD'
//         }
//       }
//       return ''; // fallback
//     };

//     this.excelData = data.map((row: any) => ({
//       itemName: row['itemName']?.toString().trim() || '',
//       mrp: Number(row['mrp']) || 0,
//       sku: row['sku']?.toString().trim() || '',
//       barcode: row['barcode']?.toString().trim() || '',
//       discountType: row['discountType']?.toString().trim() || '',

//     }));

//     console.log('Parsed Data:', this.excelData);
//   };

//   reader.readAsBinaryString(target.files[0]);
// }

onFileChange(event: any) {
  const target: DataTransfer = <DataTransfer>(event.target);
  const reader: FileReader = new FileReader();

  reader.onload = (e: any) => {
    const bstr: string = e.target.result;
    const wb: XLSX.WorkBook = XLSX.read(bstr, { type: 'binary' });

    const allData: any[] = [];

    wb.SheetNames.forEach((sheetName: string) => {
      const ws: XLSX.WorkSheet = wb.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(ws, { defval: '' });

      const rows = data.map((row: any) => ({
        itemName: row['itemName']?.toString().trim() || '',
        mrp: Number(row['mrp']) || 0,
        sku: row['sku']?.toString().trim() || '',
        barcode: row['barcode']?.toString().trim() || '',
        discountType: row['discountType']?.toString().trim() || '',
        discount:row['discount'] || '',
        itemCategoryName: sheetName // ✅ Add sheet name as category
      }));

      allData.push(...rows);
    });

    this.excelData = allData;
    console.log('Parsed Excel Data with Categories:', this.excelData);
  };

  reader.readAsBinaryString(target.files[0]);
}



//  import() {
//   if (!this.excelData.length) {
//     this.toastr.warning('No data to import');
//     return;
//   }

//   this.uploading = true;

//   this.importexcelService.importExcel(this.excelData).subscribe({
//     next: (data) => {
//       if (data && data.success) {
//         this.toastr.success(data.message);
//         this.dialogRef.close(true); 
//       } else {
//         this.toastr.error(`Import failed: ${data.message || 'Unknown error'}`);
//       }
//     },
//     error: (err) => {
//       console.error('Unexpected server error:', err);
//       this.toastr.error('Unexpected server error');
//     },
//     complete: () => {
//       this.uploading = false;
//       this.excelData = [];
//       if (this.fileInput) this.fileInput.nativeElement.value = '';
//     }
//   });
// }



import() {
  if (!this.excelData.length) {
    this.toastr.warning('No data to import');
    return;
  }

  this.uploading = true;

  this.excelData = this.excelData.map(row => ({
    ...row,
    itemTypeId: 3,
    businessId: this.businessId
  }));

  this.importexcelService.importExcel(this.excelData).subscribe({
    next: (data) => {
      if (data && data.success) {
        this.toastr.success(data.message);
        this.dialogRef.close(true);
      } else {
        this.toastr.error(`Import failed: ${data.message || 'Unknown error'}`);
      }
    },
    error: (err) => {
      console.error('Unexpected server error:', err);
      this.toastr.error('Unexpected server error');
    },
    complete: () => {
      this.uploading = false;
      this.excelData = [];
      if (this.fileInput) this.fileInput.nativeElement.value = '';
    }
  });
}



  close() {
    this.dialogRef.close();
  }
}
