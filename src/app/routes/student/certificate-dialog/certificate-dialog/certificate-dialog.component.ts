import { Component, ElementRef, ViewChild, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-certificate-dialog',
  standalone: true,
  templateUrl: './certificate-dialog.component.html',
  styleUrls: ['./certificate-dialog.component.scss'],
  imports: [CommonModule, FormsModule, HttpClientModule],
})
export class CertificateDialogComponent implements OnInit {
  private readonly router = inject(Router);
  @ViewChild('certificateContent', { static: false }) certificateContent!: ElementRef;

  student: any = {};

  ngOnInit(): void {
    const nav = window.history.state;
    if (nav && nav.student) {
      this.student = nav.student;
    } else {
      console.warn('⚠️ No student data passed!');
    }
  }
printCertificate(): void {
  const content = this.certificateContent.nativeElement.innerHTML;
  const printWindow = window.open('', '_blank', 'width=900,height=1000');
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(`
      <html>
        <head>
          <title>Student Certificate</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 30px; }
            .text-center { text-align: center; }
            .fw-bold { font-weight: bold; }
            .d-flex { display: flex; justify-content: space-between; }
            .mt-4 { margin-top: 1.5rem; }
            .mb-3 { margin-bottom: 1rem; }
            p { margin: 0.4rem 0; }
            h4, h5 { margin: 0.5rem 0; }

            /* 🔽 This hides elements with class "no-print" in print preview */
            @media print {
              .no-print { display: none !important; }
            }
          </style>
        </head>
        <body onload="window.print(); window.close()">
          ${content}
        </body>
      </html>
    `);
    printWindow.document.close();
  }
}


  close(): void {
    this.router.navigate(['/student/certificate']);
  }
}
