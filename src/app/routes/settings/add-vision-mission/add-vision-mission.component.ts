import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '@core';
import { SettingsService } from '../settings.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatOptionModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { QuillModule } from 'ngx-quill';
import { QuillEditorComponent } from '@shared/components/quill-editor/quill-editor.component';
import { MatTabsModule } from '@angular/material/tabs';

@Component({
  selector: 'app-add-vision-mission',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    MatInputModule,
    MatIconModule,
    MatTooltipModule,
    MatTabsModule,
    QuillModule,
    QuillEditorComponent,
  ],
  templateUrl: './add-vision-mission.component.html',
  styleUrl: './add-vision-mission.component.scss',
})
export class AddVisionMissionComponent {
  private fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastrService);
  private readonly settingsService = inject(SettingsService);
  private readonly authService = inject(AuthService);

  visionMissionForm!: FormGroup;
  businessId = 0;

  constructor() {
    // get businessId from logged-in user
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
      this.createForm();
    });
  }

  createForm() {
    this.visionMissionForm = this.fb.group({
      type: [''],
      title: [''],
      description: [''],
      businessId: [this.businessId],
    });
  }

 saveVisionMission(): void {
  this.visionMissionForm.markAllAsTouched();

  if (this.visionMissionForm.valid) {
    const editorValue = this.visionMissionForm.value.description;

    // Strip HTML tags, keep only plain text
    const plainText = editorValue.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');

    const payload = {
      ...this.visionMissionForm.value,
      description: plainText,
      businessId: this.businessId,
    };

    this.settingsService.addVisionMission(payload).subscribe({
      next: (res) => {
        if (res.status) {
          this.toastService.success('Vision/Mission added successfully');
          this.visionMissionForm.reset();
          this.router.navigate(['/settings/vision-mission']);
        } else {
          this.toastService.error('Failed to add Vision/Mission');
        }
      },
      error: (err) => {
        console.error('Save error:', err);
        this.toastService.error('Error while saving Vision/Mission');
      },
    });
  } else {
    this.toastService.error('Please fill all required fields');
  }
}

}
