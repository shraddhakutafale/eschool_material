import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignBusinessComponent } from './assign-business.component';

describe('AssignBusinessComponent', () => {
  let component: AssignBusinessComponent;
  let fixture: ComponentFixture<AssignBusinessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssignBusinessComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssignBusinessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
