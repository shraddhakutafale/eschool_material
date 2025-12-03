import { Routes } from '@angular/router';
import { QuoteListComponent } from './quote-list/quote-list.component';
import { AddQuoteComponent } from './add-quote/add-quote.component';
import { AddGstComponent } from './add-gst/add-gst.component';


export const routes: Routes = [
  { path: 'quote-list', component: QuoteListComponent },
  { path: 'add-quote', component: AddQuoteComponent },
  { path: 'add-quote/:id', component: AddQuoteComponent },

  { path: 'add-gst', component: AddGstComponent },

];
