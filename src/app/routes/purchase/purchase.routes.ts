import { Routes } from '@angular/router';
import { PurchaseComponent } from './purchase/purchase.component';


export const routes: Routes = [
  { path: 'purchase', component: PurchaseComponent },
  { path: '**', redirectTo: 'purchase' }
];
