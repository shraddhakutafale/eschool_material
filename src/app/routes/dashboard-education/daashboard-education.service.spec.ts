import { TestBed } from '@angular/core/testing';

import { DaashboardEducationService } from './daashboard-education.service';

describe('DaashboardEducationService', () => {
  let service: DaashboardEducationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DaashboardEducationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
