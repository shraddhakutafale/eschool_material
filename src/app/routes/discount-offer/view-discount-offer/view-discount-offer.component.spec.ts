import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewDiscountOfferComponent } from './view-discount-offer.component';

describe('ViewDiscountOfferComponent', () => {
  let component: ViewDiscountOfferComponent;
  let fixture: ComponentFixture<ViewDiscountOfferComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewDiscountOfferComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewDiscountOfferComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
