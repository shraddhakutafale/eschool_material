import { TestBed } from '@angular/core/testing';

import { ImportExcelsService } from './import-excels.service';

describe('ImportExcelsService', () => {
  let service: ImportExcelsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ImportExcelsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
