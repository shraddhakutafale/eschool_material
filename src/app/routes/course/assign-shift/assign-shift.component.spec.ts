import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignShiftComponent } from './assign-shift.component';

describe('AssignFeeComponent', () => {
  let component: AssignShiftComponent;
  let fixture: ComponentFixture<AssignShiftComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssignShiftComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssignShiftComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
