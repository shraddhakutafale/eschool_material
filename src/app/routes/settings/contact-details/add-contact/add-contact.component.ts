
import { CommonModule } from '@angular/common';
import { Component, Inject, inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatOptionModule, MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MtxDialogModule } from '@ng-matero/extensions/dialog';
import { ContactService } from '../../contact.service';
import { AuthService } from '@core';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-contact',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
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
    MatTooltipModule,
    MtxDialogModule,
  ],
  templateUrl: './add-contact.component.html',
  styleUrls: ['./add-contact.component.scss']
})
export class AddContactComponent {
   private readonly toastservice = inject(ToastrService);


  selectedFields: string[] = [];
  formData: any = {};
  businessId = 0;

  private readonly authService = inject(AuthService);

  fieldOptions = [
    { label: 'Title', value: 'title' },
    { label: 'Address', value: 'address' },
    { label: 'Telephone', value: 'telephone' },
    { label: 'Fax', value: 'fax' },
    { label: 'Email', value: 'email' },
    { label: 'Map URL', value: 'mapUrl' },
    { label: 'Extra URL', value: 'extraUrl' }
  ];

constructor(
  private dialogRef: MatDialogRef<AddContactComponent>,
  private contactService: ContactService,

  @Inject(MAT_DIALOG_DATA) public data: any
) 

{
  // Get businessId from logged-in user
  this.authService.user().subscribe(user => {
    this.businessId = user?.businessId || 0;
  });

  if (data?.contact) {
    const contact = data.contact;

    this.selectedFields = contact.contactType?.split(',') || [];

    this.formData = {};

    this.formData.title = contact.title || '';

if (contact.data) {
  const keys = ['Address', 'Telephone', 'Fax', 'Email', 'Map URL', 'Extra URL'];

  keys.forEach((key) => {
    const keyPattern = key.replace(/\s+/g, '\\s*');

    const regex = new RegExp(
      keyPattern + ':\\s*([\\s\\S]*?)(?=(Address|Telephone|Fax|Email|Map\\s*URL|Extra\\s*URL):|$)',
      'i'
    );

    const match = contact.data.match(regex);

    if (match) {
      let value = match[1].trim();

      // Remove trailing comma only if it exists
      value = value.replace(/,$/, '').trim();

      switch (key.toLowerCase().replace(/\s+/g, '')) {
        case 'address':
          this.formData.address = value;
          break;
        case 'telephone':
          this.formData.telephone = value;
          break;
        case 'fax':
          this.formData.fax = value;
          break;
        case 'email':
          this.formData.email = value;
          break;
        case 'mapurl':
          this.formData.mapUrl = value; // now full map URL
          break;
        case 'extraurl':
          this.formData.extraUrl = value;
          break;
      }
    }
  });
}



    // For any selectedFields not in `data`, initialize empty
    this.selectedFields.forEach(field => {
      if (!(field in this.formData)) {
        this.formData[field] = '';
      }
    });
  }
}
save() {
  const fieldMap: any = {
    title: 'Title',
    address: 'Address',
    telephone: 'Telephone',
    email: 'Email',
    fax: 'Fax',
    mapUrl: 'Map URL',
    extraUrl: 'Extra URL'
  };

  // Always use embed URL
  const collegeAddress = 'Mahatma Gandhi College of Science, Gadchandur, Korpana, Chandrapur, Maharashtra 442908';
  const embedUrl = `https://www.google.com/maps?q=${encodeURIComponent(collegeAddress)}&output=embed`;

  // Override formData.mapUrl
  this.formData.mapUrl = embedUrl;

  const dataStrings: string[] = [];
  this.selectedFields.forEach(field => {
    if (field === 'title') return; // skip title
    const value = this.formData[field];

    if (field === 'mapUrl') {
      dataStrings.push(`${fieldMap[field]}: ${embedUrl}`);
    } else if (value) {
      dataStrings.push(`${fieldMap[field]}: ${value}`);
    }
  });

  if (!this.selectedFields.includes('mapUrl')) {
    dataStrings.push(`Map URL: ${embedUrl}`);
  }

  const payload: any = {
    businessId: this.businessId,
    contactType: this.selectedFields.join(','),
    title: this.formData.title || '',
    address: this.formData.address || '',
    telephone: this.formData.telephone || '',
    email: this.formData.email || '',
    fax: this.formData.fax || '',
    mapUrl: embedUrl,  
    extraUrl: this.formData.extraUrl || '',
    data: dataStrings.join(', ')
  };

if (this.data?.contact?.contactId) {
  payload.contactId = this.data.contact.contactId;

  this.contactService.updateContact(payload).subscribe({
    next: () => {
      this.toastservice.success('Contact details updated successfully'); 
      this.dialogRef.close(payload);
    },
    error: (err) => {
      console.error('Error updating:', err);
      this.toastservice.error('Failed to update contact details');
    }
  });
}
else {
  this.contactService.addContact(payload).subscribe({
    next: () => {
      this.toastservice.success('Contact details added successfully'); 
      this.dialogRef.close(payload);
    },
    error: (err) => {
      console.error('Error saving:', err);
      this.toastservice.error('Failed to add contact details'); 
    }
  });
}

}



  close() {
    this.dialogRef.close(false);
  }
}


