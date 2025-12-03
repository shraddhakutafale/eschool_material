import { Routes } from '@angular/router';
import { VendorListComponent } from './vendor-list/vendor-list.component';
import { VendorComponent } from './vendor/vendor.component';


export const routes: Routes = [
  { path: 'vendor-list', component: VendorListComponent },
      { path: 'vendor', component: VendorComponent },
        { path: 'vendor/:id', component: VendorComponent },
  { path: '**', redirectTo: 'vendor-list' }

];
