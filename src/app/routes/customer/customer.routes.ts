import { Routes } from '@angular/router';
import { CustomerListComponent } from './customer-list/customer-list.component';
import { AddCustomerComponent } from './add-customer/add-customer.component';


export const routes: Routes = [
  { path: 'customer-list', component: CustomerListComponent },
    { path: 'add-customer', component: AddCustomerComponent },
    { path: 'add-customer/:id', component: AddCustomerComponent},
  { path: '**', redirectTo: 'customer-list' }
];
