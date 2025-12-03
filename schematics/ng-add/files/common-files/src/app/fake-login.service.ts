import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import { admin, LoginService, Menu } from '@core';
import { map } from 'rxjs/operators';
import { environment } from '@env/environment';

/**
 * You should delete this file in the real APP.
 */
@Injectable()
export class FakeLoginService extends LoginService {
  private token = { access_token: 'MW56YjMyOUAxNjMuY29tWm9uZ2Jpbg==', token_type: 'bearer' };

  login() {
    return of(this.token);
  }

  refresh() {
    return of(this.token);
  }

  logout() {
    return of({});
  }

  user() {
    return of(admin);
  }

  menu() {
    return this.http
      .get<{ menu: Menu[] }>(environment.apiUrl + 'user/menu' + Date.now())
      .pipe(map(res => res.menu));
  }
}
