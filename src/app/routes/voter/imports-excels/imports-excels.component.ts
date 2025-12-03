import { CommonModule } from '@angular/common';
import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { AuthService } from '@core';
import { ToastrService } from 'ngx-toastr';
import * as XLSX from 'xlsx';
import { ImportsExcelsService } from './imports-excels.service';
import { ConstituencyService } from 'app/routes/constituency/constituency.service';
import { ParliamentService } from 'app/routes/parliament/parliament.service';
import { PartService } from 'app/routes/part/part.service';

@Component({
  selector: 'app-imports-excels',
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule, MatButtonModule
  ],
  templateUrl: './imports-excels.component.html',
  styleUrl: './imports-excels.component.scss'
})
export class ImportsExcelsComponent {

//   private dialogRef = inject(MatDialogRef<ImportsExcelsComponent>);
//   private fb = inject(FormBuilder);
//   private importsExcelService = inject(ImportsExcelsService);
//   private toastr = inject(ToastrService);
//   private authService = inject(AuthService);
//   private constituencyService=inject(ConstituencyService);
//   private parliamentService=inject(ParliamentService);
//   private partService=inject(PartService)

//   @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

//   excelForm: FormGroup;
//   excelData: any[] = [];
//   uploading = false;
//   businessId: any;
//   districts: string[] = [];
//   assemblies: string[] = [];
//   parts: any[] = [];
//   languages: string[] = ['English','Marathi'];
//   stateList: any[] = [];
//   districtList: any[] = [];
//   assemblyPartsMap: any;
//    totalRecords = 0;
//     pageSize = 10;
//     page = 0;
//     sortField = 'constituencyId';
//     sortOrder = 'desc';
//     searchTerm = '';
//     filter: any = {};
//     selectedConstituencyId: number | null = null;
//     parliamentList: any;
//     isLoading: boolean=false;
//   constructor() {
//     this.excelForm = this.fb.group({
//       stateName: ['', Validators.required],
//       districtName: ['', Validators.required],
//       constituencyId: ['', Validators.required],
//       partNumber: ['', Validators.required],
//       partName: ['', Validators.required],
//       language: ['', Validators.required]
//     });
    
//   }

//   ngOnInit(): void {
//      this.loadStates();
//     this.loadDistricts();
//      this.loadParliamentList();
//      this.loadPart();
  
//   }

//   loadStates(): void {
//   this.constituencyService.getAllStates({ page: 1, perPage: 200 }).subscribe({
//     next: (res: any) => {
//       if (res.status && res.data) {
//         this.stateList = res.data;
//       }
//     },
//     error: (err) => {
//       console.error('Error loading states', err);
//     }
//   });
// }

// loadDistricts(): void {
//   this.constituencyService.getAllDistricts({ page: 1, perPage: 200 }).subscribe({
//     next: (res: any) => {
//       if (res.status && res.data && res.data.length > 0) {
//         this.districtList = res.data;
//       } else {
//         console.warn('No districts found');
//       }
//     },
//     error: (err) => {
//       console.error('Error loading districts', err);
//     }
//   });
// }

//  loadParliamentList() {
//   this.isLoading = true;

//   const params = {
//     page: this.page + 1,           // current page
//     perPage: this.pageSize,        // items per page
//     sortField: this.sortField || 'constituencyId', // default sort field
//     sortOrder: this.sortOrder || 'asc',                       // default sort order
//     search: this.searchTerm || '',    // general search term
//     filter: this.filter || null       // filter object from UI
//   };

//   this.parliamentService.getAllParliamentPaging(params)?.subscribe({
//     next: (res: any) => {
//       // Map the API data if needed
//       this.parliamentList = res.data.map(item => ({
//         ...item,
//         constituencyId: item.constituencyId,
//         constituencyCode: item.constituencyCode,
//         constituencyName: item.constituencyName,
//         stateName: item.stateName,
//         reservationType: item.reservationType,

//       }));

//       // Optional: select first item by default
//       if (this.parliamentList.length > 0) {
//         this.selectedConstituencyId = this.parliamentList[0].constituencyId;
//       }

//       // Pagination info (optional)

//       this.isLoading = false;
//     },
//     error: (err) => {
//       console.error('Error fetching parliament list', err);
//       this.parliamentList = [];
//       this.isLoading = false;
//     }
//   });
// }

// onFileChange(event: any) {
//   const target: DataTransfer = <DataTransfer>event.target;
//   const reader: FileReader = new FileReader();

//   reader.onload = (e: any) => {
//     const bstr: string = e.target.result;
//     const wb: XLSX.WorkBook = XLSX.read(bstr, { type: 'binary' });

//     const allData: any[] = [];

//     wb.SheetNames.forEach(sheetName => {
//       const ws: XLSX.WorkSheet = wb.Sheets[sheetName];
//       const data = XLSX.utils.sheet_to_json(ws, { defval: '' });

//       const rows = data.map(row => ({
//         epic_no: (row['epic_no'] || row['EPIC No'] || '').toString().trim(),
//         full_name: (row['full_name'] || row['Full Name'] || '').toString().trim(),
//         m_full_name: row['m_full_name'] || row['M Full Name'] || null,

//         husband_father_name: row['husband_father_name'] || row['Husband Father Name'] || null,
//         m_husband_father_name: row['m_husband_father_name'] || row['M Husband Father Name'] || null,

//         relation_type: row['relation_type'] || row['Relation Type'] || null,
//         m_relation_type: row['m_relation_type'] || row['M Relation Type'] || null,

//         age: row['age'] || row['Age'] || null,

//         gender: row['gender'] || row['Gender'] || null,
//         m_gender: row['m_gender'] || row['M Gender'] || null,

//         address: row['address'] || row['Address'] || null,
//         m_address: row['m_address'] || row['M Address'] || null,

//         booth_no: row['booth_no'] || row['Booth No'] || null,
//         serial_no: row['serial_no'] || row['Serial No'] || null,
//         part_no: row['part_no'] || row['Part No'] || null,
//         assembly_code: row['assembly_code'] || row['Assembly Code'] || null,
//         ward_no: row['ward_no'] || row['Ward No'] || null,
//         source_page: row['source_page'] || row['Source Page'] || null
// }));


//       allData.push(...rows);
//     });

//     // Keep only rows with epic_no and full_name
//     this.excelData = allData.filter(r => r.epic_no && r.full_name);

//     if (this.excelData.length === 0) {
//       this.toastr.error('No valid rows to import. EPIC No and Full Name are required.');
//     }

//     console.log('Parsed Excel Data:', this.excelData);
//   };

//   reader.readAsBinaryString(target.files[0]);
// }


// // import() {
// //   if (!this.excelData.length) {
// //     this.toastr.warning('No data to import');
// //     return;
// //   }

// //   // Filter out rows missing mandatory fields for voters
// //   const validData = this.excelData.filter(row => row.epic_no && row.full_name);

// //   if (!validData.length) {
// //     this.toastr.error('No valid rows to import. Ensure EPIC No and Full Name are filled.');
// //     return;
// //   }

// //   this.uploading = true;

// //   this.importsExcelService.importExcel(validData).subscribe({
// //     next: (res: any) => {
// //       if (res && res.success) {
// //         this.toastr.success(res.message || 'Data imported successfully');
// //         this.dialogRef.close(true); // close popup and notify parent
// //       } else {
// //         this.toastr.error(res.message || 'Import failed');
// //       }
// //     },
// //     error: (err) => {
// //       console.error('Excel import error:', err);
// //       this.toastr.error('Unexpected server error');
// //     },
// //     complete: () => {
// //       this.uploading = false;
// //       this.excelData = [];
// //       if (this.fileInput) this.fileInput.nativeElement.value = '';
// //     }
// //   });
// // }

// // import() {
// //   if (!this.excelData.length) {
// //     this.toastr.warning('No data to import');
// //     return;
// //   }

// //   const validData = this.excelData.filter(row => row.epic_no && row.full_name);

// //   if (!validData.length) {
// //     this.toastr.error('No valid rows to import. Ensure EPIC No and Full Name are filled.');
// //     return;
// //   }

// //   const formValues = this.excelForm.value;

// //   // ADD FORM FIELDS TO EACH EXCEL ROW
// //   const finalPayload = validData.map(item => ({
// //     ...item,  
// //       state_name: formValues.stateName,
// //       district_name: formValues.districtName,
// //       constituencyId: formValues.constituencyId,
// //       part_no: formValues.partNumber,
// //       language: formValues.language
// //   }));

// //   console.log("FINAL IMPORT PAYLOAD:", finalPayload);

// //   this.uploading = true;

// //   this.importsExcelService.importExcel(finalPayload).subscribe({
// //     next: (res: any) => {
// //       if (res && res.success) {
// //         this.toastr.success(res.message || 'Data imported successfully');
// //         this.dialogRef.close(true);
// //       } else {
// //         this.toastr.error(res.message || 'Import failed');
// //       }
// //     },
// //     error: (err) => {
// //       console.error('Excel import error:', err);
// //       this.toastr.error('Unexpected server error');
// //     },
// //     complete: () => {
// //       this.uploading = false;
// //       this.excelData = [];
// //       if (this.fileInput) this.fileInput.nativeElement.value = '';
// //     }
// //   });
// // }

// import() {
//   if (!this.excelData.length) {
//     this.toastr.warning('No data to import');
//     return;
//   }

//   const formValues = this.excelForm.value;

//   // Ensure all required form fields are filled
//   const requiredFields = ['stateName','districtName','constituencyId','partNumber','language'];
//   for (const field of requiredFields) {
//     if (!formValues[field]) {
//       this.toastr.warning(`Please fill ${field}`);
//       return;
//     }
//   }

//   // Filter Excel rows
//   const validData = this.excelData
//     .filter(row => row.epic_no?.trim() && row.full_name?.trim())
//     .map(row => ({
//       ...row,
//       epic_no: row.epic_no.trim(),
//       full_name: row.full_name.trim(),
//       state_name: formValues.stateName,
//       district_name: formValues.districtName,
//       constituencyId: formValues.constituencyId,
//       part_no: formValues.partNumber,
//       language: formValues.language
//     }));

//   if (!validData.length) {
//     this.toastr.error('No valid rows to import.');
//     return;
//   }

//   console.log('FINAL PAYLOAD:', validData);

//   this.uploading = true;

//   this.importsExcelService.importExcel(validData).subscribe({
//     next: (res: any) => {
//       if (res?.success) {
//         this.toastr.success(res.message || 'Data imported successfully');
//         this.dialogRef.close(true);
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



// onStateChange(event: Event): void {
//   const selectedState = (event.target as HTMLSelectElement).value;
//    this.loadDistrictsByState(selectedState);

//   if (!selectedState) {
//     this.districtList = [];
//     this.excelForm.patchValue({ districtName: '' });
//     return;
//   }

//   // Load districts for the selected state
//   this.constituencyService.getAllDistricts({ page: 1, perPage: 200, stateName: selectedState }).subscribe({
//     next: (res: any) => {
//       if (res.status && res.data && res.data.length > 0) {
//         this.districtList = res.data;
//         // Reset district selection
//         this.excelForm.patchValue({ districtName: '' });
//       } else {
//         this.districtList = [];
//         this.excelForm.patchValue({ districtName: '' });
//       }
//     },
//     error: (err) => {
//       console.error('Error loading districts', err);
//       this.districtList = [];
//       this.excelForm.patchValue({ districtName: '' });
//     }
//   });
// }
// loadDistrictsByState(stateName: string, selectedDistrict: string | null = null): void {
//   this.constituencyService.getAllDistricts({ page: 1, perPage: 200, stateName }).subscribe({
//     next: (res: any) => {
//       if (res.status && res.data && res.data.length > 0) {
//         this.districtList = res.data;
//         if (selectedDistrict) {
//           this.excelForm.patchValue({ districtName: selectedDistrict });
//         } else {
//           this.excelForm.patchValue({ districtName: '' });
//         }
//       } else {
//         this.districtList = [];
//         this.excelForm.patchValue({ districtName: '' });
//       }
//     },
//     error: (err) => {
//       console.error('Error loading districts', err);
//       this.districtList = [];
//       this.excelForm.patchValue({ districtName: '' });
//     }
//   });
// }



//   onAssemblyChange(event: any) {
//     const assembly = event.target.value;
//     this.parts = this.assemblyPartsMap[assembly] || [];
//     this.excelForm.patchValue({ partNumber: '', partName: '' });
//   }

//   onPartChange(event: any) {
//     const partNumber = event.target.value;
//     const part = this.parts.find(p => p.number === partNumber);
//     this.excelForm.patchValue({ partName: part ? part.name : '' });
//   }

//   loadPart(): void {
//   this.partService.getAllPartPaging({ page: 1, perPage: 200 }).subscribe({
//     next: (res: any) => {
//       if (res.status && res.data) {
//         this.parts = res.data; // store all states here
//         console.log('States loaded:', this.parts);
//       }
//     },
//     error: (err) => {
//       console.error('Error loading states', err);
//     }
//   });
// }



//   close() {
//     this.dialogRef.close();
//   }

  private dialogRef = inject(MatDialogRef<ImportsExcelsComponent>);
  private fb = inject(FormBuilder);
  private importsExcelService = inject(ImportsExcelsService);
  private toastr = inject(ToastrService);
  private constituencyService = inject(ConstituencyService);
  private parliamentService = inject(ParliamentService);
  private partService = inject(PartService);

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  excelForm: FormGroup;
  excelData: any[] = [];
  uploading = false;

  stateList: any[] = [];
  districtList: any[] = [];
  parliamentList: any[] = [];
  parts: any[] = [];
  assemblyPartsMap: any;
  languages: string[] = ['English', 'Marathi'];

  constructor() {
    this.excelForm = this.fb.group({
      stateName: ['', Validators.required],
      districtName: ['', Validators.required],
      constituencyId: ['', Validators.required],
      partNumber: ['', Validators.required],
      partName: ['', Validators.required],
      language: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadStates();
    this.loadDistricts();
    this.loadParliamentList();
    this.loadParts();
  }

  /** ----------------- Load Dropdown Data ----------------- **/

  loadStates(): void {
    this.constituencyService.getAllStates({ page: 1, perPage: 200 }).subscribe({
      next: (res: any) => {
        if (res.status && res.data) this.stateList = res.data;
      },
      error: (err) => console.error('Error loading states', err)
    });
  }

  loadDistricts(): void {
    this.constituencyService.getAllDistricts({ page: 1, perPage: 200 }).subscribe({
      next: (res: any) => this.districtList = res.status && res.data ? res.data : [],
      error: (err) => console.error('Error loading districts', err)
    });
  }

  loadDistrictsByState(stateName: string): void {
    this.constituencyService.getAllDistricts({ page: 1, perPage: 200, stateName }).subscribe({
      next: (res: any) => this.districtList = res.status && res.data ? res.data : [],
      error: (err) => this.districtList = []
    });
  }

  loadParliamentList(): void {
    this.parliamentService.getAllParliamentPaging({ page: 1, perPage: 200 }).subscribe({
      next: (res: any) => {
        this.parliamentList = res.data || [];
        console.log(this.parliamentList)
      },
      error: (err) => console.error('Error fetching parliament list', err)
    });
  }

  loadParts(): void {
    this.partService.getAllPartPaging({ page: 1, perPage: 200 }).subscribe({
      next: (res: any) => this.parts = res.status && res.data ? res.data : [],
      error: (err) => console.error('Error loading parts', err)
    });
  }

  /** ----------------- File Upload ----------------- **/

  onFileChange(event: any) {
    const target: DataTransfer = <DataTransfer>event.target;
    if (!target.files || target.files.length === 0) return;

    const reader: FileReader = new FileReader();

    reader.onload = (e: any) => {
      const bstr: string = e.target.result;
      const wb: XLSX.WorkBook = XLSX.read(bstr, { type: 'binary' });

      const allData: any[] = [];

      wb.SheetNames.forEach(sheetName => {
        const ws: XLSX.WorkSheet = wb.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(ws, { defval: '' });

        const rows = data.map(row => ({
          epic_no: (row['epic_no'] || row['EPIC No'] || '').toString().trim(),
          full_name: (row['full_name'] || row['Full Name'] || '').toString().trim(),
          m_full_name: row['m_full_name'] || row['M Full Name'] || null,
          husband_father_name: row['husband_father_name'] || row['Husband Father Name'] || null,
          m_husband_father_name: row['m_husband_father_name'] || row['M Husband Father Name'] || null,
          relation_type: row['relation_type'] || row['Relation Type'] || null,
          m_relation_type: row['m_relation_type'] || row['M Relation Type'] || null,
          age: row['age'] || row['Age'] || null,
          gender: row['gender'] || row['Gender'] || null,
          m_gender: row['m_gender'] || row['M Gender'] || null,
          address: row['address'] || row['Address'] || null,
          m_address: row['m_address'] || row['M Address'] || null,
          booth_no: row['booth_no'] || row['Booth No'] || null,
          serial_no: row['serial_no'] || row['Serial No'] || null,
          part_no: row['part_no'] || row['Part No'] || null,
          assembly_code: row['assembly_code'] || row['Assembly Code'] || null,
          ward_no: row['ward_no'] || row['Ward No'] || null,
          source_page: row['source_page'] || row['Source Page'] || null,

          state_name: row['state_name'],
          district_name: row['district_name'],
          constituencyId: row['constituencyId'],
          language: row['language']

        }));

        allData.push(...rows);
      });

      this.excelData = allData.filter(r => r.epic_no && r.full_name);

      if (!this.excelData.length) this.toastr.error('No valid rows to import. EPIC No and Full Name are required.');
      console.log('Parsed Excel Data:', this.excelData);
    };

    reader.readAsBinaryString(target.files[0]);
  }

  /** ----------------- Import Excel Data ----------------- **/

import(): void {
  if (!this.excelData.length) {
    this.toastr.warning('No data to import');
    return;
  }

  const validData = this.excelData.filter(row => row.epic_no && row.full_name);
  if (!validData.length) {
    this.toastr.error('No valid rows to import');
    return;
  }

  const f = this.excelForm.value;

  // FIXED: If empty → send NULL, not empty string
  const finalPayload = validData.map(item => ({
    ...item,

    state_name: f.stateName ? f.stateName : null,
    district_name: f.districtName ? f.districtName : null,
    language: f.language ? f.language : null,

    constituencyId: f.constituencyId 
      ? Number(f.constituencyId) 
      : null,

    part_no: f.partNumber ? Number(f.partNumber) : null
  }));

  console.log("FINAL IMPORT PAYLOAD:", finalPayload);

  this.uploading = true;

  this.importsExcelService.importExcel(finalPayload).subscribe({
    next: res => {
      if (res?.success) {
        this.toastr.success(res.message || 'Imported');
        this.dialogRef.close(true);
      } else {
        this.toastr.error(res.message || 'Import failed');
      }
    },
    error: err => {
      console.error(err);
      this.toastr.error('Server error');
    },
    complete: () => {
      this.uploading = false;
      this.excelData = [];
      if (this.fileInput) this.fileInput.nativeElement.value = '';
    }
  });
}

  /** ----------------- Event Handlers ----------------- **/

  onStateChange(event: Event): void {
    const selectedState = (event.target as HTMLSelectElement).value;
    this.loadDistrictsByState(selectedState);
  }

  onPartChange(event: any) {
    const partNumber = event.target.value;
    const part = this.parts.find(p => p.number === partNumber);
    this.excelForm.patchValue({ partName: part ? part.name : '' });
  }

  close(): void {
    this.dialogRef.close();
  }

}


