import { Routes } from '@angular/router';
import { DonationListComponent } from './donation-list/donation-list.component';
import { AddDonationComponent } from './add-donation/add-donation.component';
import { ViewDonationComponent } from './view-donation/view-donation.component';
import { DonationReceiptComponent } from './donation-receipt/donation-receipt.component';


export const routes: Routes = [
  { path: 'donation-list', component: DonationListComponent },
   { path: 'view-donation', component: ViewDonationComponent },
   { path: 'add-donation', component: AddDonationComponent },
   { path: 'donation-receipt', component: DonationReceiptComponent },
   { path: 'add-donation/:id', component: AddDonationComponent },

];
