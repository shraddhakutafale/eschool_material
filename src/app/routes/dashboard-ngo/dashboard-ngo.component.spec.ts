import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardNgoComponent } from './dashboard-ngo.component';

describe('DashboardNgoComponent', () => {
  let component: DashboardNgoComponent;
  let fixture: ComponentFixture<DashboardNgoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardNgoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardNgoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
