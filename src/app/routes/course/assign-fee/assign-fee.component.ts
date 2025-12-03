import { Component, inject, OnInit } from '@angular/core';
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
import { CourseService } from '../course.service';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { SelectionService } from '@shared/services/selection.service';
import { SelectionModel } from '@angular/cdk/collections';
import { set } from 'date-fns';

@Component({
  selector: 'app-assign-fee',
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
    MatCheckboxModule
  ],
  templateUrl: './assign-fee.component.html',
  styleUrl: './assign-fee.component.scss'
})
export class AssignFeeComponent implements OnInit {

  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<AssignFeeComponent>);
  private readonly courseService = inject(CourseService);
  private readonly toastService = inject(ToastrService);
  private readonly selectionService = inject(SelectionService);
  private data = inject(MAT_DIALOG_DATA);
  feeForm: FormGroup;

  fees: any[] = [];
  previousFees: any[] = [];
  selection = new SelectionModel<any>(true, []);

  constructor() {
    this.loadFees();
  }

  ngOnInit(): void {

  }

  // Toggle row selection
  toggleRow(row: any) {
    this.selection.toggle(row);
  }

  // Select or deselect all rows
  toggleAllRows(event: any) {
    if (event) {
      this.selection.select(...this.fees);
    } else {
      this.selection.clear();
    }
  }

  // Check if all rows are selected
  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.fees.length;
    return numSelected === numRows;
  }

  // Check if some but not all rows are selected
  isSomeSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.fees.length;
    return numSelected > 0 && numSelected < numRows;
  }

  loadFees(): void {
    this.courseService.getAllFee().subscribe((res) => {
      this.fees = res.data;
    });

    this.loadAssignedFees();

  }

  loadAssignedFees(): void {
    this.courseService.getAssignedFees({ itemId: this.data.itemId}).subscribe((res) => {
      this.previousFees = res.data;
      this.fees.forEach((fee) => {
        this.previousFees.forEach((selectedFee) => {
          if(fee.feeId === selectedFee.feeId) {
            this.selection.select(fee);
          }
        });
      });
    });
  }

  onSubmit(): void {
    if(this.selection.selected.length > 0) {
      const itemFeeMapArray = [];

      this.selection.selected.forEach((fee) => {
        if(this.previousFees.find((x) => x.feeId === fee.feeId)) {
          return;
        }else {
          itemFeeMapArray.push({ itemFeeMapId: '', itemId: this.data.itemId, feeId: fee.feeId, isDeleted:0 });
        }
      });

      this.previousFees.forEach((fee) => {
        if(!this.selection.selected.find((x) => x.feeId === fee.feeId)) {
          itemFeeMapArray.push({  itemFeeMapId: fee.itemFeeMapId, itemId: this.data.itemId, feeId: fee.feeId, isDeleted:1 });
        }
      });

      this.courseService.assignFee(itemFeeMapArray).subscribe((res) => {
        this.toastService.success(res.message);
        this.dialogRef.close(true);
      });
    } else {
      this.toastService.error('Please select at least one fee to assign');
    }

  }

   // Close the dialog
   onClose(): void {
     this.dialogRef.close(); // Close the dialog
   }


}
