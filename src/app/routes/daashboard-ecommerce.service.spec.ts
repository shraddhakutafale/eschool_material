import { TestBed } from '@angular/core/testing';

import { DaashboardEcommerceService } from './daashboard-ecommerce.service';

describe('DaashboardEcommerceService', () => {
  let service: DaashboardEcommerceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DaashboardEcommerceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
