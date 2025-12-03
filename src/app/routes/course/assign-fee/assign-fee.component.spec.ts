import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignFeeComponent } from './assign-fee.component';

describe('AssignFeeComponent', () => {
  let component: AssignFeeComponent;
  let fixture: ComponentFixture<AssignFeeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssignFeeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssignFeeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
