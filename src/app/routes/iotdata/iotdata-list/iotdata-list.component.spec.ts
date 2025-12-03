import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IotdataListComponent } from './iotdata-list.component';

describe('IotdataListComponent', () => {
  let component: IotdataListComponent;
  let fixture: ComponentFixture<IotdataListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IotdataListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IotdataListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
