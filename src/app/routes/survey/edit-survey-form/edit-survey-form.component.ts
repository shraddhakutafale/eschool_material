import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SurveyService } from '../survey.service';
import { CommonModule } from '@angular/common';
import { AuthService } from '@core';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
declare var bootstrap: any;
import * as bootstrap from 'bootstrap';


@Component({
  selector: 'app-edit-survey-form',
  imports: [FormsModule,CommonModule,ReactiveFormsModule ,DragDropModule],
  templateUrl: './edit-survey-form.component.html',
  styleUrl: './edit-survey-form.component.scss'
})
export class EditSurveyFormComponent {
 formId!: string;
  surveyForm!: FormGroup;
  formStructure: any[] = [];
  businessId: number = 0;
page = 0;
  pageSize = 10;
  totalRecords = 0;
  showFields = false;
  @ViewChild('addFieldModalRef') addFieldModalRef!: ElementRef;
modalInstance: any;
  shouldOpenPopup = false;
isPopupOpen = false;

  list: any[] = [];
  sortField = 'formId'; // Adjust to actual field used for sorting
  sortOrder = 'asc';
  searchTerm = '';
  fieldName = '';
fieldDescription = '';
fieldType = '';
fieldOptions = '';

fieldTypes = [
  'Short Answer', 'Paragraph', 'Heading', 'Sub-heading',
  'Number', 'Email', 'Select', 'Check Box',
  'Radio Button', 'Date', 'Time'
];
  filter: any = {
    formHeader: '',
    formDescripton: '',
    startDate: '',
    endDate: '',
    dateRange: '',
    footerMessage: '',
  };
hover: any;
  constructor(
    private route: ActivatedRoute,
    private surveyService: SurveyService,
    private fb: FormBuilder,
    private authService: AuthService
  ) {}
  @ViewChild('addFieldModalRef') modalElement!: ElementRef;

 ngOnInit(): void {
  this.initForm(); // make sure surveyForm is not undefined

  this.authService.user().subscribe(user => {
    this.businessId = user?.businessId || 0;
    this.loadFormList();
  });

  this.route.paramMap.subscribe(params => {
    this.formId = params.get('formId') || '';
    if (this.list.length > 0 && this.formId) {
      this.loadSelectedForm(this.formId);
    }
  });
}

ngAfterViewInit() {
  if (this.addFieldModalRef) {
    this.modalInstance = new bootstrap.Modal(this.addFieldModalRef.nativeElement);
  }
}

openModal() {
  this.modalInstance = new bootstrap.Modal(this.modalElement.nativeElement, {
    backdrop: false,
    focus: true
  });
  this.modalInstance.show();
}

showOptionsInput(): boolean {
  return ['Select', 'Check Box', 'Radio Button'].includes(this.fieldType);
}

onFieldTypeChange() {
  if (!this.showOptionsInput()) {
    this.fieldOptions = '';
  }
}


saveField() {
  if (!this.fieldName || !this.fieldType) return;

  const newField = {
    name: this.fieldName,
    description: this.fieldDescription,
    type: this.fieldType,
    options: this.showOptionsInput()
      ? this.fieldOptions.split(',').map(opt => opt.trim())
      : [],
    value: '',
    required: false
  };

  this.formStructure.push(newField);
  this.surveyForm.addControl('field_' + (this.formStructure.length - 1), this.fb.control(''));

  // Reset inputs
  this.fieldName = '';
  this.fieldDescription = '';
  this.fieldType = '';
  this.fieldOptions = '';
}

loadFormList() {
  const params = {
    page: this.page + 1,
    perPage: this.pageSize,
    sortField: this.sortField,
    sortOrder: this.sortOrder,
    search: this.searchTerm,
    filter: this.filter,
    businessId: parseInt(this.businessId as any, 10) || 0,
  };

  this.surveyService.getAllFormPaging(params).subscribe(res => {
    this.list = res.data.map((form: any) => ({
      ...form,
      assignedUserCount: form.assignedUserCount || 0
    }));

    this.totalRecords = res.pagination.totalItems;
    this.page = res.pagination.currentPage - 1;
    this.pageSize = res.pagination.perPage;

    // After list loads, if formId is already present, load that form
    if (this.formId) {
      this.loadSelectedForm(this.formId);
    }

    // open popup if needed
   if (this.formId) {
  this.shouldOpenPopup = true;
  this.loadSelectedForm(this.formId);
}

  });
}



initForm() {
  this.surveyForm = this.fb.group({
  formHeader: [''],
  formDescripton: [''],
  footerMessage: ['']
});


}

saveForm() {
  // Sync dynamic fields into formStructure
  this.formStructure.forEach((field, i) => {
    field.value = this.surveyForm.get('field_' + i)?.value || '';
  });

  const payload = {
    formHeader: this.surveyForm.value.formHeader,
    formDescripton: this.surveyForm.value.formDescripton,
    footerMessage: this.surveyForm.value.footerMessage,
    formStructureJson: JSON.stringify(this.formStructure),
    businessId: this.businessId,
    formId: this.formId || null
  };

  if (this.formId) {
    // 🔄 Update existing
    this.surveyService.updateForm(payload).subscribe({
      next: () => alert('Form updated successfully!'),
      error: err => {
        console.error('Update error:', err);
        alert('Failed to update form');
      }
    });
  } else {
    // 🆕 Create new
    this.surveyService.addForm(payload).subscribe({
      next: res => {
        this.formId = res.formId; // store id so further saves become updates
        alert('Form created successfully!');
      },
      error: err => {
        console.error('Create error:', err);
        alert('Failed to create form');
      }
    });
  }
}


loadSelectedForm(formId: string) {
  const selectedForm = this.list.find(f => String(f.formId) === String(formId));
  if (!selectedForm) return;

  this.initForm();

  // Patch main form fields
  this.surveyForm.patchValue({
    formHeader: selectedForm.formHeader,
    formDescripton: selectedForm.formDescripton,
    footerMessage: selectedForm.footerMessage
  });

  // Parse and rebuild formStructure
  try {
    this.formStructure = JSON.parse(selectedForm.formStructureJson || '[]');
    if (!Array.isArray(this.formStructure)) this.formStructure = [];
  } catch {
    this.formStructure = [];
  }

  this.rebuildFormControls();

  // Patch values into dynamic fields
  this.formStructure.forEach((field, i) => {
    this.surveyForm.get('field_' + i)?.setValue(field.value || '');
  });
}


addField(newField: any) {
  this.formStructure.push(newField);
  this.surveyForm.addControl('field_' + (this.formStructure.length - 1), this.fb.control(newField.value || ''));
}

// removeField(index: number) {
//   this.formStructure.splice(index, 1);
//   this.surveyForm.removeControl('field_' + index);

//   // After removing a field, controls with higher indices need to be renamed/decremented:
//   // A simple way is to rebuild controls:
//   Object.keys(this.surveyForm.controls)
//     .filter(key => key.startsWith('field_'))
//     .forEach(key => this.surveyForm.removeControl(key));

//   this.formStructure.forEach((field, i) => {
//     this.surveyForm.addControl('field_' + i, this.fb.control(field.value || ''));
//   });
// }

moveFieldUp(index: number) {
  if (index === 0) return; // already top
  [this.formStructure[index - 1], this.formStructure[index]] = [this.formStructure[index], this.formStructure[index - 1]];
  this.rebuildFormControls();
}

moveFieldDown(index: number) {
  if (index === this.formStructure.length - 1) return; // already bottom
  [this.formStructure[index + 1], this.formStructure[index]] = [this.formStructure[index], this.formStructure[index + 1]];
  this.rebuildFormControls();
}
// private rebuildFormControls() {
//   // Remove all dynamic controls
//   Object.keys(this.surveyForm.controls)
//     .filter(key => key.startsWith('field_'))
//     .forEach(key => this.surveyForm.removeControl(key));

//   // Add controls again with updated order and current values
//   this.formStructure.forEach((field, i) => {
//     this.surveyForm.addControl('field_' + i, this.fb.control(field.value || ''));
//   });
// }

dropField(event: CdkDragDrop<string[]>) {
    if (event.previousIndex === event.currentIndex) return;

    moveItemInArray(this.formStructure, event.previousIndex, event.currentIndex);
    this.rebuildFormControls();
  }

  // Rebuild reactive form controls for form fields after reorder/add/remove
  private rebuildFormControls() {
    Object.keys(this.surveyForm.controls)
      .filter(k => k.startsWith('field_'))
      .forEach(k => this.surveyForm.removeControl(k));

    this.formStructure.forEach((field, i) => {
      this.surveyForm.addControl('field_' + i, this.fb.control(field.value || ''));
    });
  }

 removeField(index: number) {
  this.formStructure.splice(index, 1);
  this.rebuildFormControls();
}


  onRequiredChange(index: number, event: any) {
    this.formStructure[index].required = event.target.checked;
  }

}
