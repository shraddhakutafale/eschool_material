import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddCourseGroupComponent } from './add-course-group.component';

describe('AddCourseGroupComponent', () => {
  let component: AddCourseGroupComponent;
  let fixture: ComponentFixture<AddCourseGroupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddCourseGroupComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddCourseGroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
