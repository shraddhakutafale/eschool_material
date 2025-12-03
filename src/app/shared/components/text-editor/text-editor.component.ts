import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { QuillModule } from 'ngx-quill';
import Quill from 'quill';
import { MediaLibraryComponent } from "../media-library/media-library.component";
import { CommonModule } from '@angular/common';
import { AddMediaComponent } from 'app/routes/blog/add-media/add-media.component';

@Component({
  selector: 'app-text-editor',
  imports: [CommonModule, FormsModule, QuillModule, MediaLibraryComponent],
  templateUrl: './text-editor.component.html',
  styleUrl: './text-editor.component.scss'
})
export class TextEditorComponent {
  content: string = '';
  @Output() contentChange = new EventEmitter<string>();
  private quillInstance: any = null;
 @Output() close = new EventEmitter<void>();

  closePopup() {
    this.close.emit();
  }
 showMediaLibrary = false;
  currentMediaType: 'image' | 'video' = 'image';

editorModules = {
  toolbar: {
    container: [
      ['bold', 'italic', 'underline'],
      [{ header: 1 }, { header: 2 }],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['link'], // keep default link
      [{ 'insert': 'image' }], // placeholder for custom icon
      [{ 'insert': 'video' }]
      
    ],
    handlers: {
      image: () => {   // override default image
        this.currentMediaType = 'image';
        this.showMediaLibrary = true;
      },
      video: () => {   // override default video
        this.currentMediaType = 'video';
        this.showMediaLibrary = true;
      }
    }
  }
};

openMedia(type: 'image' | 'video') {
  this.currentMediaType = type;
  this.showMediaLibrary = true;
}

 onEditorCreated(editor: any) {
    this.quillInstance = editor;
  }

  onChange() {
    this.contentChange.emit(this.content);
  }

  // onMediaSelected(url: string | null) {
  //   this.showMediaLibrary = false;
  //   if (!url) return;

  //   const quill = (Quill as any).find(document.querySelector('.ql-editor'));
  //   const range = quill.getSelection();

  //   if (this.currentMediaType === 'image') {
  //     quill.insertEmbed(range.index, 'image', url);
  //   } else if (this.currentMediaType === 'video') {
  //     quill.insertEmbed(range.index, 'video', url);
  //   }
  // }

  public insertImages(urls: string[] = []) {
  if (!this.quillInstance || !urls || urls.length === 0) return;

  try {
    urls.forEach((url) => {
      // get current selection; if none, append at end
      const range = this.quillInstance.getSelection(true);
      const index = range ? range.index : this.quillInstance.getLength();

      // insert image embed and a newline after it
      this.quillInstance.insertEmbed(index, 'image', url, 'user');
      this.quillInstance.insertText(index + 1, '\n', 'user');

      // move cursor below inserted image
      this.quillInstance.setSelection(index + 2, 0, 'user');
    });

    // update model & emit change so parent form stays in sync
    this.content = this.quillInstance.root.innerHTML || this.content;
    this.contentChange.emit(this.content);
  } catch (e) {
    console.error('insertImages failed', e);
  }
}

 onMediaSelected(urls: string[]) {
    this.showMediaLibrary = false;
    if (!urls?.length || !this.quillInstance) return;

    let range = this.quillInstance.getSelection(true);
    let insertIndex = range ? range.index : this.quillInstance.getLength();

    urls.forEach((url) => {
      if (this.currentMediaType === 'image') {
        this.quillInstance.insertEmbed(insertIndex, 'image', url, 'user');
      } else {
        this.quillInstance.insertEmbed(insertIndex, 'video', url, 'user');
      }
      insertIndex += 2; // move cursor down
    });

    this.quillInstance.setSelection(insertIndex, 0, 'user');
    this.content = this.quillInstance.root.innerHTML;
    this.contentChange.emit(this.content);
  }


}