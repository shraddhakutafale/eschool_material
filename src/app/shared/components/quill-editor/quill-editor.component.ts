import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { QuillModule } from 'ngx-quill';
import { MediaLibraryComponent } from "../media-library/media-library.component";
import { CommonModule } from '@angular/common';
import Quill from 'quill';

@Component({
  selector: 'app-quill-editor',
  imports: [QuillModule, FormsModule, MediaLibraryComponent,CommonModule],
  templateUrl: './quill-editor.component.html',
  styleUrl: './quill-editor.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: QuillEditorComponent,
      multi: true,
    },
  ],
})
export class QuillEditorComponent implements ControlValueAccessor, OnInit{

  @Input() formControlName: string | undefined;
  @Output() contentChange = new EventEmitter<string>();
    private quillInstance: Quill | null = null;
   content: string = '';
 @Output() close = new EventEmitter<void>();
   showMediaLibrary = false;
  currentMediaType: 'image' | 'video' = 'image';

  editorConfig = {
    toolbar: [
      ['bold', 'italic', 'underline'],  // Bold, Italic, Underline
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],  // Ordered and Bullet lists
      ['link'],  // Link button
      [{ 'header': '1' }, { 'header': '2' }, { 'header': '3' }],  // H1, H2, H3 headers
    ]
  };

  editorContent = '';
  onChange = (_: any) => {};
  onTouched = () => {};

  constructor() {}

  ngOnInit(): void {}

  // Implement ControlValueAccessor interface methods
  writeValue(value: any): void {
    if (value) {
      this.editorContent = value;
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  // Emit content change on editor input
  onEditorCreated(editor: Quill) {
    this.quillInstance = editor;
  }

  onEditorChange(value: string): void {
    this.editorContent = value;
    this.onChange(value);
    this.contentChange.emit(value);
  }

  openMedia(type: 'image' | 'video') {
    this.currentMediaType = type;
    this.showMediaLibrary = true;
  }

onMediaSelected(urls: string[]) {
  this.showMediaLibrary = false;
  if (!urls?.length || !this.quillInstance) return;

  const range = this.quillInstance.getSelection(true);
  let insertIndex = range ? range.index : this.quillInstance.getLength();

  urls.forEach((url) => {
    // Insert relative URL only
    if (this.currentMediaType === 'image') {
      this.quillInstance!.insertEmbed(insertIndex, 'image', url, 'user');
    } else {
      this.quillInstance!.insertEmbed(insertIndex, 'video', url, 'user');
    }
    insertIndex += 2;
  });

  this.quillInstance.setSelection(insertIndex, 0, 'user');
  this.content = this.quillInstance.root.innerHTML;

  // ✅ Normalize any full URLs to relative paths before saving
  this.content = this.content.replace(/https?:\/\/[^/]+\/uploads\//g, '');
  this.contentChange.emit(this.content);
}



}
