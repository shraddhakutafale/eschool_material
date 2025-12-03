import { TestBed } from '@angular/core/testing';

import { ParliamentService } from './parliament.service';

describe('ParliamentService', () => {
  let service: ParliamentService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ParliamentService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
