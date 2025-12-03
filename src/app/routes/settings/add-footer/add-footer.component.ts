import { Component, inject, OnInit, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@core';
import { SettingsService } from '../settings.service';
import { WebsiteService } from 'app/routes/website/website.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-add-footer',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatSnackBarModule,
    MatFormFieldModule,
    MatSelectModule,
    MatCheckboxModule
  ],
  templateUrl: './add-footer.component.html',
  styleUrls: ['./add-footer.component.scss']
})
export class AddFooterComponent implements OnInit {
  private fb = inject(FormBuilder);
  private websiteService = inject(WebsiteService);
  private settingsService = inject(SettingsService);
  private toastService = inject(ToastrService);
  private dialogRef = inject(MatDialogRef<AddFooterComponent>);
  private authService = inject(AuthService);
  private data = inject(MAT_DIALOG_DATA);

  footerForm!: FormGroup;
  businessId = 0;
  menus: any[] = [];
  isEditMode = false;
  isLoading: boolean = false;

  ngOnInit(): void {
    this.footerForm = this.fb.group({
      footerId: [0],
      footerTitle: [''],      // Footer Section Title
      title: [''],            // Menu/Child Title
      parentFooterId: [],   // Must be array for multiple select
      url: [''],
      businessId: ['']
    });

    this.authService.user().subscribe(user => {
      this.businessId = user?.businessId || 0;
      this.footerForm.patchValue({ businessId: this.businessId });

      // Load menus first and patch edit values after
      this.loadMenus(() => {
        if (this.data && this.data.footer) {
          this.isEditMode = true;

          // Convert footerTitle (names) to menu IDs
          const selectedNames = this.data.footer.footerTitle
            ? this.data.footer.footerTitle.split(',').map((x: string) => x.trim())
            : [];

          const parentIds = this.menus
            .filter(m => selectedNames.includes(m.menuName))
            .map(m => m.menuId);

          this.footerForm.patchValue({
            ...this.data.footer,
            parentFooterId: parentIds
          });

          // Update footerTitle and URL based on selected menus
          this.onMenuChange();
        }
      });
    });
  }

  loadMenus(callback?: Function) {
    this.isLoading = true;

    this.websiteService.getAll().subscribe({
      next: (res: any) => {
        this.menus = res.data.filter((m: any) => {
          const parentId = Number(m.parentMenuId);
          const isActive = Number(m.isDeleted) === 0;
          return m.businessId === this.businessId && isActive && parentId !== 0;
        });

        this.isLoading = false;

        if (callback) callback();
      },
      error: (err) => {
        console.error('Failed to load menus:', err);
        this.menus = [];
        this.isLoading = false;
      }
    });
  }

  onMenuChange() {
    const selectedIds = this.footerForm.get('parentFooterId')?.value || [];
    const selectedMenus = this.menus.filter(m => selectedIds.includes(m.menuId));

    this.footerForm.patchValue({
      footerTitle: selectedMenus.map(m => m.menuName).join(', '),
      url: selectedMenus.map(m => m.value).join(', ')
    });
  }

  onSubmit() {
    if (!this.footerForm.valid) {
      this.footerForm.markAllAsTouched();
      this.toastService.warning('Please fill all required fields.', 'Validation');
      return;
    }

    const formValue = { ...this.footerForm.value, businessId: this.businessId };

    const request$ = this.isEditMode
      ? this.settingsService.updateFooter(formValue)
      : this.settingsService.createFooter(formValue);

    request$.subscribe({
      next: () => {
        this.toastService.success(`Footer ${this.isEditMode ? 'updated' : 'created'} successfully!`);
        this.dialogRef.close(true);
      },
      error: (err) => {
        console.error('Error saving footer:', err);
        this.toastService.error(`Failed to ${this.isEditMode ? 'update' : 'create'} footer.`);
      }
    });
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
