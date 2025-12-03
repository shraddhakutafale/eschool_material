import { TestBed } from '@angular/core/testing';

import { ImportsExcelsService } from './imports-excels.service';

describe('ImportsExcelsService', () => {
  let service: ImportsExcelsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ImportsExcelsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
