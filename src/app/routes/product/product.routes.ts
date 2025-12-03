import { Routes } from '@angular/router';
import { ProductListComponent } from './product-list/product-list.component';
import { AddProductComponent } from './add-product/add-product.component';
import { AddCategoryComponent } from './add-category/add-category.component';
import { AddServiceComponent } from '../service/add-service/add-service.component';
import { AddCourseComponent } from '../course/add-course/add-course.component';
import { AddPriceComponent } from './add-price/add-price.component';
import { ProductCategoryListComponent } from './product-category-list/product-category-list.component';
import { StockListComponent } from '../inventory/stock-list/stock-list.component';



export const routes: Routes = [
  { path: 'product-list', component: ProductListComponent },
  { path: 'add-product', component: AddProductComponent },
  { path: 'add-price', component: AddPriceComponent },

  { path: 'add-product/:id', component: AddProductComponent },
  { path: 'add-category', component: AddCategoryComponent},
  { path: 'product-category-list', component: ProductCategoryListComponent},
  { path: 'add-category/:id', component: AddCategoryComponent },
 { path: 'stock', component: StockListComponent },
  { path: 'stock-list', component: StockListComponent },

];
