import { TestBed } from '@angular/core/testing';

import { ListSmsService } from './list-sms.service';

describe('ListSmsService', () => {
  let service: ListSmsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ListSmsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
