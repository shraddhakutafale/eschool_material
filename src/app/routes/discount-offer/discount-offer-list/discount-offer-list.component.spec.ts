import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiscountOfferListComponent } from './discount-offer-list.component';

describe('DiscountOfferListComponent', () => {
  let component: DiscountOfferListComponent;
  let fixture: ComponentFixture<DiscountOfferListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiscountOfferListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DiscountOfferListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
