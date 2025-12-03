import { Routes } from '@angular/router';

import { ItemListComponent } from './item-list/item-list.component';
import { ItemCategoryListComponent } from './item-category-list/item-category-list.component';
import { StockListComponent } from './stock-list/stock-list.component';
import { AddStockComponent } from './stock-list/add-stock/add-stock.component';

export const routes: Routes = [
  { path: 'item-list', component: ItemListComponent },
  { path: 'item-category-list', component: ItemCategoryListComponent },
  // { path: 'stock', component: StockListComponent },
  // { path: 'stock-list', component: StockListComponent },

  { path: 'add-stock ', component: AddStockComponent },

];
