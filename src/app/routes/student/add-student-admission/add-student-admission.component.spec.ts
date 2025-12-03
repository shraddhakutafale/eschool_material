import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddStudentAdmissionComponent } from './add-student-admission.component';

describe('AddStudentAdmissionComponent', () => {
  let component: AddStudentAdmissionComponent;
  let fixture: ComponentFixture<AddStudentAdmissionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddStudentAdmissionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddStudentAdmissionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
