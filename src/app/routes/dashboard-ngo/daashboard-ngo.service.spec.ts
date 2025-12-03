import { TestBed } from '@angular/core/testing';

import { DaashboardNgoService } from './daashboard-ngo.service';

describe('DaashboardNgoService', () => {
  let service: DaashboardNgoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DaashboardNgoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
