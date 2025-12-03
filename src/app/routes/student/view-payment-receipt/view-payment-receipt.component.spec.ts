import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewPaymentReceiptComponent } from './view-payment-receipt.component';

describe('ViewPaymentReceiptComponent', () => {
  let component: ViewPaymentReceiptComponent;
  let fixture: ComponentFixture<ViewPaymentReceiptComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewPaymentReceiptComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewPaymentReceiptComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
