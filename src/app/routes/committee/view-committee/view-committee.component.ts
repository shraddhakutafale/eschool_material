import { Component, Inject, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { environment } from '@env/environment';

@Component({
  selector: 'app-view-committee',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './view-committee.component.html',
  styleUrls: ['./view-committee.component.scss']
})
export class ViewCommitteeComponent implements OnInit {
  public path: string = environment.uploadUrl;
  showFullDesc = false;
  committeeShortDesc: string = '';

  constructor(
    public dialogRef: MatDialogRef<ViewCommitteeComponent>,
    @Inject(MAT_DIALOG_DATA) public committee: any
  ) {}

  ngOnInit() {
    this.committeeShortDesc = this.stripHtmlTags(this.committee.description || '').slice(0, 300);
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
