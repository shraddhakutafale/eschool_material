import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignSurveyUserComponent } from './assign-survey-user.component';

describe('AssignSurveyUserComponent', () => {
  let component: AssignSurveyUserComponent;
  let fixture: ComponentFixture<AssignSurveyUserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssignSurveyUserComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssignSurveyUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
