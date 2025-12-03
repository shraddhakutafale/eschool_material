import { CommonModule } from '@angular/common';
import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule, MatOptionModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DomSanitizer } from '@angular/platform-browser';
import { environment } from '@env/environment';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { Subscription } from 'rxjs';
import { SurveyService } from '../survey.service';
declare var bootstrap: any;


@Component({
  selector: 'app-add-survey',
  imports: [
     CommonModule,
        FormsModule,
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
            MtxDialogModule,
  ],
  templateUrl: './add-survey.component.html',
  styleUrl: './add-survey.component.scss'
})
export class AddSurveyComponent {
 formTitle = '';
  footerMessage = '';
  formPreviewFields: any[] = [];
FormForm!: any; 
  // Field modal inputs
  fieldName = '';
  fieldDescription = '';
  fieldType = '';
  fieldOptions = '';

  fieldTypes = [
    'Short Answer', 'Paragraph', 'Heading', 'Sub-heading',
    'Number', 'Email', 'Select', 'Check Box',
    'Radio Button', 'Date', 'Time'
  ];
private dialog = inject(MtxDialog);
  private readonly sanitizer = inject(DomSanitizer);
  @ViewChild('fieldModalRef') fieldModalRef!: ElementRef;
  fieldModalInstance: any;

  private surveyService = inject(SurveyService);
  private fb = inject(FormBuilder);

 constructor() {
    this.FormForm = this.fb.group({
      formId: [''],
      formTitle: ['', [Validators.required]],
      formDescription: [''],
   
      businessId: [''],

    });
   
  }
  
   public path: string = environment.uploadUrl;
        businessId: number = 0;
        businessSub!: Subscription;
      
  @ViewChild('addFieldModalRef') modalElement!: ElementRef;
  modalInstance: any;

 ngAfterViewInit(): void {
    this.fieldModalInstance = new bootstrap.Modal(this.fieldModalRef.nativeElement);
  }

 openModal() {
  this.modalInstance = new bootstrap.Modal(this.modalElement.nativeElement, {
    backdrop: false,
    focus: true
  });
  this.modalInstance.show();
}

 
// Show options box for Select, Radio Button, Check Box
showOptionsInput(): boolean {
  return ['Select', 'Check Box', 'Radio Button'].includes(this.fieldType);
}

// Optional: handle field type change (can reset fieldOptions if needed)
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
        : []
    };

    this.formPreviewFields.push(newField);

    // Reset inputs
    this.fieldName = '';
    this.fieldDescription = '';
    this.fieldType = '';
    this.fieldOptions = '';
  }


 
removeField(index: number) {
  this.formPreviewFields.splice(index, 1);
}
 saveForm() {
  const payload = {
    formHeader: this.formTitle,
    formDescripton: this.footerMessage, // Keep existing footer text mapping
    footerMessage: this.footerMessage,  // NEW FIELD for database
    formStructureJson: JSON.stringify(this.formPreviewFields),
    businessId: this.businessId
  };

  this.surveyService.addForm(payload).subscribe({
    next: res => {
      console.log('Form saved successfully', res);
      this.formTitle = '';
      this.footerMessage = '';
      this.formPreviewFields = [];
    },
    error: err => console.error('Form save failed', err)
  });
}


 
}