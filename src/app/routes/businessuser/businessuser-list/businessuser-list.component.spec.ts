import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BusinessuserListComponent } from './businessuser-list.component';

describe('BusinessuserListComponent', () => {
  let component: BusinessuserListComponent;
  let fixture: ComponentFixture<BusinessuserListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BusinessuserListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BusinessuserListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
