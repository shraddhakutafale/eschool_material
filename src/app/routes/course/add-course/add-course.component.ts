import { Component, ElementRef, Inject, inject, OnInit, Renderer2, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, Validators, FormArray } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon'; // <-- Import MatIconModule
import { CourseService } from '../course.service';
import { ToastrService } from 'ngx-toastr';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { DomSanitizer } from '@angular/platform-browser';
import { ProductService } from 'app/routes/product/product.service';
import { InventoryService } from 'app/routes/inventory/inventory.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CropperComponent } from '@shared';
import { environment } from '@env/environment';
import { AddItemCategoryComponent } from 'app/routes/inventory/add-item-category/add-item-category.component';
import { MatCardModule } from '@angular/material/card';
import { MatTab, MatTabsModule } from '@angular/material/tabs';
import { AddBatchesComponent } from '../add-batches/add-batches.component';
import { AddSubjectsComponent } from '../add-subjects/add-subjects.component';
import { QuillModule } from 'ngx-quill';
import { QuillEditorComponent } from '@shared/components/quill-editor/quill-editor.component';
import { AddFeeComponent } from '../add-fee/add-fee.component';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';
import { LoadingSpinnerComponent } from '@shared/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-add-course',
  templateUrl: './add-course.component.html',
  styleUrls: ['./add-course.component.scss'],
  standalone: true, // Standalone component
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    CommonModule,
    MatOptionModule,
    ReactiveFormsModule,
    MatIconModule, // <-- Add this to imports array
    MatCardModule,
    FormsModule,
    QuillModule,
    MatTabsModule,
    QuillEditorComponent,
    MatAutocompleteModule,
    LoadingSpinnerComponent
  ],
})
export class AddCourseComponent implements OnInit {
  private dialog = inject(MtxDialog);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly productService = inject(ProductService);
  private readonly businessContext = inject(BusinessContextService);
  private readonly courseService = inject(CourseService);
  private readonly inventoryService = inject(InventoryService);
  private readonly toastService = inject(ToastrService);
  private fb = inject(FormBuilder);
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
    private readonly authService = inject(AuthService);

  public path: string = environment.uploadUrl;

  product: any = {};
  itemId: string | null = null;
  businessId: number = 0;
  businessSub!: Subscription;
  imageChangedEvent: Event | null = null;
  croppedImage = '';
  units: any[] = [];
  itemCategories: any[] = [];
  productForm!: FormGroup<any>;
  course: any;
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  productImages: any[] = [];
  coverImage: string | null = null;
  finalPrice: number | null = null;
  filterFees: any[] = [];

  get feesDetailsArryForm(): FormArray {
    return this.productForm.get('feesDetails') as FormArray;
  }
  //batch
  filterBatch: any[] = [];
  get batchDetailsArryForm(): FormArray {
    return this.productForm.get('batchDetails') as FormArray;
  }

  //subject
  filterSubject: any[] = [];
  get subjectDetailsArryForm(): FormArray {
    return this.productForm.get('subjectDetails') as FormArray;
  }

  isLoading = true;
  feeList: any[] = [];
  shiftList: any[] = [];
  subjectList: any[] = [];

  totalRecords = 0;
  pageSize = 10;
  page = 0;
  sortField = 'feeId';
  sortOrder = 'asc';
  searchTerm = '';
  filter: any = {};
  showFields = false;

  multiSelectable = true;
  rowSelectable = true;
  hideRowSelectionCheckbox = false;
  showToolbar = true;
  columnHideable = true;
  columnSortable = true;
  columnPinnable = true;
  rowHover = false;
  rowStriped = false;
  showPaginator = false;
  columnResizable = false;
  selectedperticularName: any = '';
  selectedFee: any = '';
  isUploading = false;

  constructor() {
    this.createForm();
  }

  ngOnInit(): void {
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
      // Retrieve the product from state (passed during navigation)
      const course = history.state.course;

      // Check if the staff is available in the state
      if (course) {
        console.log('Editing staff with data:', course);
        this.course = course; // Assign the passed staff data
      this.createForm(course); // ✅ now works
      } else {
        console.log('Creating a new staff');
        this.createForm(); // Empty form for creating a new staff
      }
      this.loadItemCategories();
    });

  }



  ngAfterViewInit(): void {
    const buttons = this.el.nativeElement.querySelectorAll('.size-btn');

    buttons.forEach((button: HTMLElement) => {
      this.renderer.listen(button, 'click', () => {
        // Remove 'active' class from all buttons
        buttons.forEach((btn: HTMLElement) => this.renderer.removeClass(btn, 'active'));

        // Add 'active' class to the clicked button
        this.renderer.addClass(button, 'active');
      });
    });

  }

  addFeesRow(): void {
    this.feesDetailsArryForm.push(this.createFees(null, null, null, null, null,null));
  }

  addBatchRow(): void {
    this.batchDetailsArryForm.push(this.createBatch(null, null, null, null, null, null));
  }

  addSubjectRow(): void {
    this.subjectDetailsArryForm.push(this.createSubject(null, null, null, null));
  }

  removeFeesRow(index) {
    if (this.feesDetailsArryForm.length === 1) {
      this.toastService.warning('At least one fee detail is required');
      return;
    }
    this.feesDetailsArryForm.removeAt(index);
  }

  removeBatchRow(index) {
    if (this.batchDetailsArryForm.length === 1) {
      this.toastService.warning('At least one shift detail is required');
      return;
    }
    this.batchDetailsArryForm.removeAt(index);
  }

  removeSubjectRow(index) {
    if (this.subjectDetailsArryForm.length === 1) {
      this.toastService.warning('At least one subject detail is required');
      return;
    }
    this.subjectDetailsArryForm.removeAt(index);
  }

  createFees(feeId, perticularName, itemId, feesType, amount, businessId): FormGroup {
    return this.fb.group({
      feeId: [feeId],
      perticularName: [perticularName],
      itemId: [itemId],
      feesType: [feesType],
      amount: [amount],
      businessId: [businessId],

    });
  }

  createBatch(shiftId, shiftName, itemId, startTime, endTime, intake): FormGroup {
    return this.fb.group({
      shiftId: [shiftId],
      shiftName: [shiftName],
      itemId: [itemId],
      startTime: [startTime],
      endTime: [endTime],
      intake: [intake],
    });
  }

  createSubject(subjectId, subjectName, itemId, subjectDesc): FormGroup {
    return this.fb.group({
      subjectId: [subjectId],
      subjectName: [subjectName],
      itemId: [itemId],
      subjectDesc: [subjectDesc],
    });
  }

  addFee() {
    const dialogRef = this.dialog.originalOpen(AddFeeComponent, {
      width: '800px',
      data: {},
    });

    dialogRef.afterClosed().subscribe(() => {});
  }

  addShift() {
    const dialogRef = this.dialog.originalOpen(AddBatchesComponent, {
      width: '800px',
      data: {},
    });

    dialogRef.afterClosed().subscribe(() => {});
  }

  addSubject() {
    const dialogRef = this.dialog.originalOpen(AddSubjectsComponent, {
      width: '800px',
      data: {},
    });

    dialogRef.afterClosed().subscribe(() => {});
  }

  loadFeeList() {
    this.isLoading = true;
    this.courseService.getAllFee().subscribe(res => {
      this.feeList = res.data;
      this.isLoading = false;
    });
  }

  loadShiftList() {
    this.isLoading = true;
    this.courseService.getAllShift().subscribe(res => {
      this.shiftList = res.data;
      this.isLoading = false;
    });
  }

  loadSubjectList() {
    this.isLoading = true;
    this.courseService.getAllSubject().subscribe(res => {
      this.subjectList = res.data;
      this.isLoading = false;
    });
  }
createForm(course: any = null): void {
  const isEdit = !!course;

  this.productForm = this.fb.group({
    itemId: [course?.itemId || null],
    itemName: [course?.itemName || '', Validators.required],
    itemCode: [course?.itemCode || ''],
    description: [course?.description || ''],
    itemCategoryId: [course?.itemCategoryId || ''],
    barcode: [course?.barcode || ''],
    sku: [course?.sku || ''],
    hsnCode: [course?.hsnCode || ''],
    discount: [course?.discount || ''],
    discountType: [course?.discountType || ''],
    mrp: [course?.mrp || ''],
    duration: [course?.duration || ''],
    coverImage: [course?.coverImage || ''],
    businessId: [course?.businessId || this.businessId || ''],

    feesDetails: this.fb.array(
      isEdit && course.feesDetails?.length
        ? course.feesDetails.map(fee =>
            this.createFees(
              fee.feeId,
              fee.perticularName,
              fee.itemId,
              fee.feesType,
              fee.amount,
              fee.businessId
            )
          )
        : [this.createFees(null, null, null, null, null, null)]
    ),

    subjectDetails: this.fb.array(
      isEdit && course.subjectDetails?.length
        ? course.subjectDetails.map(subject =>
            this.createSubject(
              subject.subjectId,
              subject.subjectName,
              subject.itemId,
              subject.subjectDesc
            )
          )
        : [this.createSubject(null, null, null, null)]
    ),

    batchDetails: this.fb.array(
      isEdit && course.batchDetails?.length
        ? course.batchDetails.map(batch =>
            this.createBatch(
              batch.shiftId,
              batch.shiftName,
              batch.itemId,
              batch.startTime,
              batch.endTime,
              batch.intake
            )
          )
        : [this.createBatch(null, null, null, null, null, null)]
    ),
  });
}


  // Method to be triggered when user types in the perticularName input field
  onPerticularNameChange(event: any, index: number): void {
    const enteredParticularName = event.option.value;

    // Find the fee details that match the entered perticularName
    let selectedFee = this.feeList.find(
      fee => fee.perticularName.toLowerCase() === enteredParticularName.toLowerCase()
    );

    this.productForm.get('feesDetails').get(index.toString())?.patchValue({
      feeId: selectedFee.feeId,
      perticularName: selectedFee.perticularName,
      feesType: selectedFee.feesType,
      amount: selectedFee.amount,
    });
  }

  onShiftNameChange(event: any, index: number): void {
    const enteredShiftName = event.option.value;

    let selectedShift = this.shiftList.find(
      shift => shift.shiftName.toLowerCase() === enteredShiftName.toLowerCase()
    );

    this.productForm.get('batchDetails').get(index.toString())?.patchValue({
      batchId: selectedShift.batchId,
      batchName: selectedShift.batchName,
      startTime: selectedShift.startTime,
      endTime: selectedShift.endTime,
      intake: selectedShift.intake,
    });
  }

  onSubjectNameChange(event: any, index: number): void {
    const enteredSubjectName = event.option.value;

    let selectedSubject = this.subjectList.find(
      subject => subject.subjectName.toLowerCase() === enteredSubjectName.toLowerCase()
    );

    this.productForm.get('subjectDetails').get(index.toString())?.patchValue({
      subjectId: selectedSubject.subjectId,
      subjectName: selectedSubject.subjectName,
      subjectDesc: selectedSubject.subjectDesc,
    });
  }

  loadItemCategories(): void {
    this.courseService.getAllItemCategory().subscribe((response: any) => {
      // Filter categories where itemTypeId is 3
      this.itemCategories = response.data.filter(item => item.itemTypeId == 1);
      console.log(this.itemCategories);
    });
  }

onFileChange(event: any) {
  const file = event.target.files[0];

  if (file) {
    // 👉 Don't start loader yet
    const dialog = this.dialog.originalOpen(CropperComponent, {
      data: { event: event, cropRatio: 1 },
    });

    dialog.afterClosed().subscribe((result: any) => {
      if (result) {
        // 👉 Start loader only when processing/uploading
        this.isUploading = true;

        const reader = new FileReader();
        reader.onload = (e: any) => {
          const resultData = e.target?.result as string;
          console.log('FileReader Result:', resultData);

          const uploadBox = this.el.nativeElement.querySelector('.upload-box');
          this.renderer.setStyle(uploadBox, 'background-image', `url(${resultData})`);
          this.coverImage = resultData;

          // 👉 stop loader after preview is set
          this.isUploading = false;
        };

        reader.readAsDataURL(result);
      } else {
        // 👉 Ensure loader is stopped if cropper is closed
        this.isUploading = false;
      }
    });
  }
}


  setExistingImage(imagePath: string) {
    if (imagePath) {
      setTimeout(() => {
        const uploadBox = this.el.nativeElement.querySelector('.upload-box');
        if (uploadBox) {
          this.renderer.setStyle(uploadBox, 'background-image', `url(${imagePath})`);
        }
      }, 0);
    }
  }

  openFileChooser() {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: any) {
    const input = event.target as HTMLInputElement;
    // const file = event.target.files[0];
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      if (file) {
        const dialog = this.dialog.originalOpen(CropperComponent, {
          data: { event:event, cropRatio: 1 },
        });
        dialog.afterClosed().subscribe((result: any) => {
          if (result) {
            console.log(result);
            const reader = new FileReader();
            reader.onload = (e: any) => {
              // Create Object URL
              const result = e.target?.result as string;
              this.productImages.push(result); // Add the selected image to the array

              // const uploadBox = this.el.nativeElement.querySelector('.upload-box');
              // this.renderer.setStyle(uploadBox, 'background-image', `url(${result})`);
              // this.productImages =result;
            };

            reader.readAsDataURL(result);
          }
        });
      }
    }
  }

  // Function to convert base64 to Blob
  base64ToBlob(base64: string, contentType: string = 'image/jpeg') {
    const byteCharacters = atob(base64.split(',')[1]); // Decode base64 string
    const byteArrays = [];

    // Create a byte array from the base64 string
    for (let offset = 0; offset < byteCharacters.length; offset++) {
      byteArrays.push(byteCharacters.charCodeAt(offset));
    }

    // Create a Blob from the byte array
    return new Blob([new Uint8Array(byteArrays)], { type: contentType });
  }

  appendFormArrayData(formData: FormData, key: string, arrayData: any[]): void {
    arrayData.forEach((item, index) => {
      // For each item in the FormArray, append it as individual form controls
      for (const subKey in item) {
        if (item.hasOwnProperty(subKey)) {
          formData.append(`${key}[${index}][${subKey}]`, item[subKey]);
        }
      }
    });
  }

  addProduct(): void {
    this.productForm.markAllAsTouched();
    if (this.productForm.valid) {
      const formData = new FormData();

      // Append all form data (other product details)
      for (const key in this.productForm.value) {
        if (this.productForm.value.hasOwnProperty(key)) {
          if (Array.isArray(this.productForm.value[key])) {
            // If the value is an array (FormArray), handle it separately
            this.appendFormArrayData(formData, key, this.productForm.value[key]);
          } else {
            // Append other non-array form controls
            formData.append(key, this.productForm.value[key]);
          }
        }
      }
      formData.append('itemTypeId', '1'); // Add itemTypeId as '1' for all products

      // ✅ Add businessId
      formData.append('businessId', (parseInt(this.businessId as any, 10) || 0).toString());

      // Convert and append the cover image (base64 to Blob)
      if (this.coverImage) {
        const coverImageBlob = this.base64ToBlob(this.coverImage);
        formData.append('coverImage', coverImageBlob, 'cover_image.jpg'); // Append as binary data
      }

      this.productImages.forEach((productImage, index) => {
        // Convert the base64 image string to a Blob
        const imageBlob = this.base64ToBlob(productImage);

        // Append the Blob to FormData
        // `product_image_${index}.jpg` is used as a unique file name for each image
        formData.append('images', imageBlob, `product_image_${index}.jpg`);
      });

      // Check if productId exists to decide whether to update or add
      if (this.productForm.value.itemId) {
        // Update existing product
        this.courseService.update(formData).subscribe(res => {
          if (res.status) {
            this.toastService.success('Course updated successfully');
            this.router.navigate(['/course/course-list']);
          } else {
            this.toastService.error('Course not updated');
          }
        });
      } else {
        // Add new product
        this.courseService.add(formData).subscribe(res => {
          if (res.status) {
            this.toastService.success('Course added successfully');
            this.router.navigate(['/course/course-list']);
          } else {
            this.toastService.error('Course not added');
          }
        });
      }
    } else {
      console.log('Form is invalid');
    }
  }

  addCategory() {
    // Navigate to the add-category page with returnUrl parameter
    this.router.navigate(['/course/add-course-group'], {
      queryParams: { returnUrl: '/course/add-course' } // Pass returnUrl as query parameter
    });
  }
}
