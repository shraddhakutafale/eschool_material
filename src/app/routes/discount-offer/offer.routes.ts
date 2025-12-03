import { Routes } from '@angular/router';
import { DiscountOfferListComponent } from './discount-offer-list/discount-offer-list.component';
import { AddDiscountOfferComponent } from './add-discount-offer/add-discount-offer.component';



export const routes: Routes = [
  { path: 'discount-offer-list', component: DiscountOfferListComponent},
  { path: 'add-discount-offer', component: AddDiscountOfferComponent },
  { path: 'add-discount-offer/:id', component: AddDiscountOfferComponent },

  { path: '**', redirectTo: 'discount-offer-list' }




];
