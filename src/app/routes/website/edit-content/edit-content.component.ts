import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { ActivatedRoute, Router } from '@angular/router';
import { QuillEditorComponent } from '@shared/components/quill-editor/quill-editor.component';
import { QuillModule } from 'ngx-quill';
import { WebsiteService } from '../website.service'; 
import { ToastrService } from 'ngx-toastr'; 
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { AddComponent } from '../add/add.component';
import { DomSanitizer } from '@angular/platform-browser';
import { forkJoin } from 'rxjs';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { environment } from '@env/environment';

@Component({
  selector: 'app-edit-content',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCardModule,
    MatTabsModule,
    MatAutocompleteModule,
    MatIconModule,
    QuillModule,
    QuillEditorComponent,
    DragDropModule,
      

    
  ],
  templateUrl: './edit-content.component.html',
  styleUrl: './edit-content.component.scss'
})
export class EditContentComponent implements OnInit {
  contentForm!: FormGroup;

  menuId!: number;
  businessId!: number;
  icons: any[] = [];
  public path = environment.uploadUrl; 
  contentItems = [];
  allContent = [];

  private fb = inject(FormBuilder);
  private router = inject(Router);
  private websiteService = inject(WebsiteService);
  private readonly dialog = inject(MtxDialog);
  private toastr = inject(ToastrService);
  private sanitizer = inject(DomSanitizer);   
  private readonly toastservice = inject(ToastrService);
   private route = inject(ActivatedRoute);
  contentData: any;
  contentId: string;

  drop(event: CdkDragDrop<any[]>) {
  moveItemInArray(this.contentItems, event.previousIndex, event.currentIndex);
   const updatedPriorities = this.contentItems.map((item, index) => {
    return {
      itemId: item.itemId,
      contentId: item.contentId,
      priority: index + 1,
    };
  });

  // Call API to update priority
  this.websiteService.updateContentOrder(updatedPriorities).subscribe({
    next: (res: any) => {
      if (res.status) {
        this.toastr.success('Priority updated successfully');
      } else {
        this.toastr.error('Failed to update priority');
      }
    },
    error: (err) => {
      console.error(err);
      this.toastr.error('Error while updating priority');
    }
  });
}





ngOnInit() {
  
  const nav = this.router.getCurrentNavigation();
  const content = nav?.extras.state?.['content'];

  this.menuId = content?.menuId;
  this.businessId = content?.businessId;

  this.contentId = this.route.snapshot.paramMap.get('id');

  console.log(this.contentId);

  this.contentForm = this.fb.group({
    elementType: new FormControl(''),
    title: new FormControl(''),
    content: new FormControl(''),
    contentId: new FormControl(''),
    displayName: new FormControl(''),
    label: new FormControl(''),
    value: new FormControl(''),
    businessId: new FormControl(''),
    menuId: new FormControl(''),
  });

  // ✅ First get icons, THEN call loadEditData
  forkJoin({
    icons: this.websiteService.getAllIcon(),
    elements: this.websiteService.getAllElement()
  }).subscribe({
    next: (res: any) => {
    this.icons = res.icons?.data || [];

    const elements = (res.elements?.status && Array.isArray(res.elements.data)) ? res.elements.data : [];

    this.icons = this.icons;

    this.allContent = elements.map((el: any) => {
      // find icon based on displayName
      const icon = this.icons.find((i: any) => i.iconName === el.displayName);

      return {
        ...el,
        iconName: icon?.iconName || '',
        iconImageUrl: icon?.iconImageUrl || '',
        showPreview: false, // 👈 preview hidden by default
      };
    });

    console.log(this.allContent);

      // ✅ Call loadEditData AFTER icons are ready
      this.loadEditData();
    },
    error: (err) => {
      console.error('Error fetching icons:', err);
      this.toastr.error('Failed to load icons');
    }
  });
}





loadEditData(): void {
  const navigation = history.state;
  let contentId: number | null = null;

  if (navigation && navigation.content) {
   // const navContent = navigation.content;

    const navContent = this.allContent.find(
      (c: any) => c.contentId === this.contentId
    );

    this.contentForm.patchValue({
      title: navContent.title || '',
      content: navContent.content || '',
      elementType: navContent.elementType || '',
      contentId: navContent.contentId || '',
      menuId: navContent.menuId || '',
      businessId: navContent.businessId || ''
    });

    console.log(navContent)
    contentId = navContent.contentId;

    // ✅ Use elements from navigation state if available
    if (Array.isArray(navContent.elements) && navContent.elements.length > 0) {
      this.contentItems = navContent.elements.map((el: any) => {
        const icon = this.icons.find((i: any) => i.iconName === el.displayName);

        return {
          ...el,
          iconName: icon?.iconName || '',
          iconImageUrl: icon?.iconImageUrl || '',
          value: this.extractValue(el.value),
          showPreview: false
        };
      });

      return; // ✅ No need to call API
    }
  }

  // ✅ If contentId is not passed via state, get from route
  const routeId = this.route.snapshot.paramMap.get('contentId');
  if (!contentId && routeId) {
    contentId = +routeId;
    this.contentForm.patchValue({ contentId });
  }

  // ✅ Only call API if needed
  if (contentId) {
    this.websiteService.getAllElement().subscribe({
      next: (res: any) => {
        if (res.status && res.data?.elements?.length) {
          this.contentItems = res.data.elements.map((el: any) => {
            const icon = this.icons.find(i => i.iconName === el.displayName);

            return {
              ...el,
              iconName: icon?.iconName || '',
              iconImageUrl: icon?.iconImageUrl || '',
              value: this.extractValue(el.value),
              showPreview: false
            };
          });
        } 
      },
      error: () => {
        this.toastr.error('Failed to fetch content by ID');
      }
    });
  }

  console.log(this.contentItems);

}





  onSubmit() {
  if (this.contentForm.valid) {
    const formValue = this.contentForm.value;

    const formData = {
      ...formValue,
      menuId: formValue.menuId || this.menuId,       // prefer form value, else fallback
      businessId: formValue.businessId || this.businessId
    };

    this.websiteService.createContent(formData).subscribe((res: any) => {
      if (res.status) {
        this.toastr.success('Content saved successfully');
        this.router.navigate(['website/content']);
      } else {
        this.toastr.error('Failed to save content');
      }
    });
  } else {
    this.toastr.warning('Please fill in required fields');
  }
}



onElementSelect(event: any) {
    const type = event.value;
    const contentId = this.contentForm.get('contentId')?.value;

    if (type && contentId) {
      this.add({ type, contentId }); // ✅ Pass both to modal
    } else {
      this.toastr.warning('Missing content ID or type');
    }
  }

  add(data: { type: string, contentId: number }) {
  const ref = this.dialog.originalOpen(AddComponent, {
    width: '600px',
    data: data,
  });

  ref.afterClosed().subscribe((result) => {
    if (result) {
      // ✅ Optional: map icon to match UI
      const icon = this.icons.find(i => i.iconName === result.displayName);

      const newItem = {
        ...result,
        iconName: icon?.iconName || '',
        iconImageUrl: icon?.iconImageUrl || '',
        value: result.value, // ✅ extract human-readable content
      };

      // ✅ Patch into contentItems array
      this.contentItems = [...this.contentItems, newItem];
    }
  });
}

 extractValue(jsonValue: string): string {
    if (!jsonValue) return '';

    const trimmed = jsonValue.trim();

    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(jsonValue);

        if (parsed.selectedPdf) return parsed.selectedPdf;
        if (parsed.selectedImages) return parsed.selectedImages;
        if (parsed.content) return parsed.content;

        return '';
      } catch (e) {
        console.warn('Invalid JSON format:', jsonValue);
        // fall through to return raw string
      }
    }

    return jsonValue;
  }

// Extract filename from full path
getFileName(path: string): string {
  if (!path) return '';
  const parts = path.split('/');
  return parts[parts.length - 1];
}

// Check if file is image
isImage(file: string): boolean {
  return /\.(jpg|jpeg|png|jfif)$/i.test(file);
}

// Check if file is pdf
isPdf(file: string): boolean {
  return /\.pdf$/i.test(file);
}

  togglePreview(item: any) {
    item.showPreview = !item.showPreview;
  }








onDelete(item: any) {

  console.log(item);

  const payload = { itemId: item.itemId };

  this.websiteService.deleteElement(payload).subscribe({
    next: (res) => {
      if (res.status) {
        // Update the array properly
        this.contentItems = [...this.contentItems.filter(i => i.itemId !== item.itemId)];
        this.toastr.success('Item deleted successfully');
      } else {
        this.toastr.error(res.message || 'Failed to delete item');
      }
    },
    error: (err) => {
      console.error(err);
      this.toastr.error('Something went wrong while deleting item');
    }
  });
}


getImages(item: any): string[] {
  if (!item.value) return [];

  // Split by comma and filter only valid images
  return item.value
    .split(',')
    .map(img => img.trim())
    .filter(img => this.isImage(img)); // optional: only image files
}





}
