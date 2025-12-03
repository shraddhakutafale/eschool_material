import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CourseShiftComponent } from './course-shift.component';

describe('CourseShiftComponent', () => {
  let component: CourseShiftComponent;
  let fixture: ComponentFixture<CourseShiftComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CourseShiftComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CourseShiftComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
