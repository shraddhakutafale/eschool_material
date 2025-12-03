import { Component } from '@angular/core';
import {  Inject, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { environment } from '@env/environment';


@Component({
  selector: 'app-view-data',
  imports: [
     CommonModule,
        MatDialogModule,
        MatButtonModule,
        MatIconModule,
        MatCardModule
  ],
  templateUrl: './view-data.component.html',
  styleUrl: './view-data.component.scss'
})
export class ViewDataComponent {
  public path: string = environment.uploadUrl;
  showFullDesc = false;
  dataShortDesc: string = '';

  constructor(
    public dialogRef: MatDialogRef<ViewDataComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit() {
    this.dataShortDesc = this.stripHtmlTags(this.data.description || '').slice(0, 300);
  }

  close(): void {
    this.dialogRef.close();
  }

  toggleDescription() {
    this.showFullDesc = !this.showFullDesc;
  }

  stripHtmlTags(html: string): string {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || '';
  }
}
