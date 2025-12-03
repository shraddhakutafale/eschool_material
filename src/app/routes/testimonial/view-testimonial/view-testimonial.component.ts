import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-view-testimonial',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatIconModule, MatCardModule, FormsModule],
  templateUrl: './view-testimonial.component.html',
  styleUrls: ['./view-testimonial.component.scss']
})
export class ViewTestimonialComponent {
  uploadUrl = 'http://localhost:8080/uploads/'; // Adjust this based on your server

  stars: number[] = [1, 2, 3, 4, 5]; // Fixed array for 5-star rating system

  constructor(
    public dialogRef: MatDialogRef<ViewTestimonialComponent>,
    @Inject(MAT_DIALOG_DATA) public testimonial: any
  ) {
    console.log('Testimonial Data:', this.testimonial);
  }

  /** Returns the full image URL */
  getImageUrl(imagePath: string): string {
    return imagePath ? `${this.uploadUrl}${imagePath}` : 'assets/default-user.png';
  }

  /** Handles rating selection */
  selectRating(starCount: number) {
    this.testimonial.rating = starCount; // Updates the rating
  }

  /** Closes the dialog */
  close() {
    this.dialogRef.close();
  }
}
