import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardEducationTraningComponent } from './dashboard-education-traning.component';

describe('DashboardEducationTraningComponent', () => {
  let component: DashboardEducationTraningComponent;
  let fixture: ComponentFixture<DashboardEducationTraningComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardEducationTraningComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardEducationTraningComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
