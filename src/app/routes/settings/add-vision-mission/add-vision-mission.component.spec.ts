import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddVisionMissionComponent } from './add-vision-mission.component';

describe('AddVisionMissionComponent', () => {
  let component: AddVisionMissionComponent;
  let fixture: ComponentFixture<AddVisionMissionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddVisionMissionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddVisionMissionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
