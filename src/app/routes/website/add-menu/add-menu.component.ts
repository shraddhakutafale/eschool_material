import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '@core';
import { ToastrService } from 'ngx-toastr';
import { WebsiteService } from '../website.service';

@Component({
  selector: 'app-add-menu',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatButtonModule],
  templateUrl: './add-menu.component.html',
  styleUrls: ['./add-menu.component.scss']
})
export class AddMenuComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private websiteService = inject(WebsiteService);
  private toastService = inject(ToastrService);
  private dialogRef = inject(MatDialogRef<AddMenuComponent>);

  menuForm!: FormGroup;
  businessId = 0;

  parentMenus = [
    { id: 0, name: 'Main Menu' },
    { id: 50, name: 'About HEI' }  // ✅ static About HEI id=50
  ];

  ngOnInit(): void {
    this.menuForm = this.fb.group({
      menuName: ['', Validators.required],
      parentMenu: [0, Validators.required], // default parent
      menuType: ['URL', Validators.required],
      linkValue: [''],
      fileValue: [null],
      fileOriginalName: [''],
      businessId: [0, Validators.required]
    });

    this.authService.user().subscribe(user => {
      this.businessId = user?.businessId || 0;
      this.menuForm.patchValue({ businessId: this.businessId });
      this.loadParentMenus();
    });

    this.menuForm.get('menuType')?.valueChanges.subscribe(type => {
      if (type === 'File') {
        this.menuForm.get('fileValue')?.setValidators([Validators.required]);
        this.menuForm.get('linkValue')?.clearValidators();
      } else {
        this.menuForm.get('linkValue')?.setValidators([Validators.required]);
        this.menuForm.get('fileValue')?.clearValidators();
      }
      this.menuForm.get('linkValue')?.updateValueAndValidity();
      this.menuForm.get('fileValue')?.updateValueAndValidity();
    });
  }

  loadParentMenus() {
    this.websiteService.getAll().subscribe({
      next: (res: any) => {
        const dynamicMenus = res.data
          .filter((m: any) => (m.isDeleted === 0 || m.isDeleted === '0') && m.businessId == 13)
          .map((m: any) => ({
            id: m.menuId,
            name: m.menuName
          }));

        const aboutIndex = this.parentMenus.findIndex(m => m.id === 50);
        this.parentMenus = [
          ...this.parentMenus.slice(0, aboutIndex + 1),
          ...dynamicMenus
        ];
      },
      error: (err) => {
        console.error('Failed to load parent menus:', err);
        this.parentMenus = [
          { id: 0, name: 'Main Menu' },
          { id: 50, name: 'About HEI' }
        ];
      }
    });
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.menuForm.patchValue({
        fileValue: file,
        fileOriginalName: file.name
      });
    }
  }

  onSubmit() {
    if (!this.menuForm.valid) {
      this.menuForm.markAllAsTouched();
      this.toastService.warning('Please fill all required fields.', 'Validation');
      return;
    }

    const formData = new FormData();
    formData.append('menuName', this.menuForm.value.menuName);
    formData.append('parentMenu', this.menuForm.value.parentMenu || '0'); // ✅ parentMenu=50 for About HEI children
    formData.append('menuType', this.menuForm.value.menuType);
    formData.append('businessId', this.menuForm.value.businessId);

    if (this.menuForm.value.menuType === 'File') {
      formData.append('file', this.menuForm.value.fileValue);
      formData.append('originalName', this.menuForm.value.fileOriginalName);
    } else {
      formData.append('linkValue', this.menuForm.value.linkValue);
    }

    this.websiteService.createMenu(formData).subscribe({
      next: () => {
        this.toastService.success('Menu created successfully!', 'Success');
        this.dialogRef.close(true);
      },
      error: (err) => {
        console.error('Error creating menu:', err);
        this.toastService.error('Failed to create menu.', 'Error');
      }
    });
  }
}
