import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';

@Injectable({
  providedIn: 'root'
})
export class BusinessuserService {

  private readonly restService = inject(RestService);
  constructor() { }
}
