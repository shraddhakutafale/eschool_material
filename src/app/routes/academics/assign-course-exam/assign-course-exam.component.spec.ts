import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignSubjectExamComponent } from './assign-course-exam.component';

describe('AssignFeeComponent', () => {
  let component: AssignSubjectExamComponent;
  let fixture: ComponentFixture<AssignSubjectExamComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssignSubjectExamComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssignSubjectExamComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
