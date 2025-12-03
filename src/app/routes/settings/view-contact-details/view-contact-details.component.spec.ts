import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewContactDetailsComponent } from './view-contact-details.component';

describe('ViewContactDetailsComponent', () => {
  let component: ViewContactDetailsComponent;
  let fixture: ComponentFixture<ViewContactDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewContactDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewContactDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
