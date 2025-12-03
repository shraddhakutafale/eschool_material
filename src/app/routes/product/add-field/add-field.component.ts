import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatOptionModule, MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MtxDialogModule } from '@ng-matero/extensions/dialog';

@Component({
  selector: 'app-add-field',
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
      MtxDialogModule,
      FormsModule,
      ReactiveFormsModule
  ],
  templateUrl: './add-field.component.html',
  styleUrl: './add-field.component.scss'
})
export class AddFieldComponent {
  // private readonly fb = inject(FormBuilder);


  // constructor(){

  // }
  fieldName: string = '';
  fieldDescription: string = '';
  fieldType: string = '';
  selectOptions: string = ''; // For holding select options when fieldType is 'select'
  formHeader: string = '';
  formDescripton: string = '';
  formStructure: any[] = [];
  selectedFieldIndex: number | null = null;
  newfieldName: string = '';
  formData: any[] = [];
  oldfieldName: string = '';
  modifiedArray: any[] = [];
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<AddFieldComponent>);



 ngOnInit(): void {
   
 }

 onFieldTypeChange(event: any) {
   if (this.fieldType !== 'select') {
     this.selectOptions = '';
   }
 }

 addField() {

  if (!this.fieldName) {
    this.resetFieldInputs()
    return;
  }

  for (let data of this.formStructure) {

    if (this.fieldName != this.oldfieldName) {

      if (data.label === this.fieldName) {
        this.resetFieldInputs();
        return;
      }
    }
  }

  const newField: any = {
    label: this.fieldName,
    fieldDescription: this.fieldDescription,
    type: this.fieldType,
    required: false
  };

  if (this.fieldType === 'select' || this.fieldType === 'radio' || this.fieldType === 'checkbox') {
    newField.options = this.selectOptions.split(',').map(option => option.trim());
  } else if (this.fieldType === 'Quation Answer') {
    newField.options = this.selectOptions.split(',').map(option => {
      const [emoji, label] = option.split(':').map(part => part.trim());
      return { emoji, label };
    });
  }

  if (this.selectedFieldIndex !== null) {
    // Update the existing field
    this.formStructure[this.selectedFieldIndex] = newField;
    this.selectedFieldIndex = null;

    console.log(newField);
    this.newfieldName = newField.label;
    this.updateAllFormData();
  } else {
    // Add a new field
    console.log('push');
    this.formStructure.push(newField);
  }

  // Reset fields
  this.resetFieldInputs();
  console.log(this.formStructure);
}
 
 resetFieldInputs() {
   this.fieldName = '';
   this.fieldDescription = '';
   this.fieldType = '';
   this.selectOptions = ''; // If relevant
   this.oldfieldName = ''; // Reset old field name if editing
   // Add any other fields that need to be reset here
 }
 

 updateAllFormData() {
   const firstArray = this.formStructure; // Updated form structure
   const secondArray = this.formData; // Array of formDataJson objects

   console.log(firstArray);
   console.log(secondArray);

   // Create a mapping of old keys to new keys from the form structure
   const keyMapping: { [oldKey: string]: string } = {};
   firstArray.forEach((field) => {
     console.log(field);
     const oldKey = this.oldfieldName; // Assuming `oldLabel` contains the old key
     const newKey = this.newfieldName;
     keyMapping[oldKey] = newKey;
   });

   console.log("Key Mapping:", keyMapping);

   // New array to store modified data
   this.modifiedArray = secondArray.map((entry: { formDataJson: string;[key: string]: any }) => {
     // Parse the existing formDataJson
     const parsedData = JSON.parse(entry.formDataJson);
     const modifiedData: { [key: string]: any } = {};

     // Replace keys based on the mapping
     Object.keys(parsedData).forEach((oldKey) => {
       const newKey = keyMapping[oldKey] || oldKey; // Fallback to oldKey if no mapping exists
       modifiedData[newKey] = parsedData[oldKey];
     });

     return {
       ...entry, // Spread the original entry
       formDataJson: JSON.stringify(modifiedData), // Convert back to JSON string
     };
   });

   this.formData = [...this.modifiedArray];

   console.log(this.formData);
   console.log(this.modifiedArray);
 }

 
 onClose(): void {
    this.dialogRef.close();
  }


}
