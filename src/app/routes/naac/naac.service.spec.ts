import { TestBed } from '@angular/core/testing';

import { NaacService } from './naac.service';

describe('NaacService', () => {
  let service: NaacService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NaacService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
