import { Component, Inject, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-view-contact-details',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatTooltipModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './view-contact-details.component.html',
  styleUrls: ['./view-contact-details.component.scss']
})
export class ViewContactDetailsComponent {
  fields: { type: string; value: string }[] = [];

  constructor(
    public dialogRef: MatDialogRef<ViewContactDetailsComponent>,
    @Inject(MAT_DIALOG_DATA) public contact: any,
  ) {
    this.fields = this.parseFields(contact?.data || '');
  }

  close(): void {
    this.dialogRef.close();
  }

  getLabel(type: string): string {
    switch(type) {
      case 'address': return 'Address';
      case 'telephone': return 'Telephone';
      case 'email': return 'Email';
      case 'fax': return 'Fax';
      case 'mapurl': return 'Map';
      default: return '';
    }
  }

  getIconClass(type: string): string {
    switch(type) {
      case 'address': return 'bi-geo-alt';
      case 'telephone': return 'bi-telephone';
      case 'email': return 'bi-envelope';
      case 'fax': return 'bi-printer';
    }
  }

 private parseFields(data: string): { type: string; value: string }[] {
  const fields: { type: string; value: string }[] = [];
  const keys = ['Address', 'Telephone', 'Fax', 'Email', 'Map URL', 'Extra URL'];

  keys.forEach((key, index) => {
    // Replace spaces with \s* for flexible matching
    const keyPattern = key.replace(/\s+/g, '\\s*');

    // Match everything after key: until next key or end
    const regex = new RegExp(
      keyPattern + ':\\s*([\\s\\S]*?)(?=' + keys.slice(index + 1).map(k => k.replace(/\s+/g, '\\s*') + ':').join('|') + '|$)',
      'i'
    );

    const match = data.match(regex);
    if (match) {
      let value = match[1].trim();
      value = value.replace(/,$/, '').trim(); // remove trailing comma if any
      fields.push({ type: key.toLowerCase().replace(/\s/g, ''), value });
    }
  });

  return fields;
}

}
