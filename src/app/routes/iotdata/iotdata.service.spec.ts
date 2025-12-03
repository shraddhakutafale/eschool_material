import { TestBed } from '@angular/core/testing';

import { IotdataService } from './iotdata.service';

describe('IotdataService', () => {
  let service: IotdataService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(IotdataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
