import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  protected readonly restService = inject(RestService);

 

 getAllProduct(params:any): Observable<any> {
  return this.restService.post('item/getall', params); // No params
}
 addCategory(value: any): Observable<any> {
    return this.restService.post('item/createcategory', value);
  }
getAllTagsFromItems(businessId: number, itemTypeId: number | null = 3): Observable<any> {
  // include itemTypeId if your backend expects it (index now treats it as optional)
  return this.restService.post('item/getall', { businessId, itemTypeId });
}
getTags(businessId: number, itemTypeId: number | null = null): Observable<any> {
  return this.restService.post('tag/getall', { businessId, itemTypeId });
}

createTag(value: any): Observable<any> {
  return this.restService.post('tag/create', value);
}


  getAllProductPaging(params:any): Observable<any> {
    return this.restService.post('item/getallpaging', params);
  }

  addProduct(formData: any): Observable<any> {
    return this.restService.post('item/create', formData);
  }


  updateProduct(itemId: any): Observable<any> {
    return this.restService.post('item/update', itemId);
  }

  deleteproduct(value: any): Observable<any> {
    return this.restService.post('item/delete', value);
  }

  updatePrice(value: any): Observable<any> {
    return this.restService.post('item/delete', value);
  }

  addPrice(value: any): Observable<any> {
    return this.restService.post('item/delete', value);
  }

 

  updateCategory(value: any): Observable<any> {
    return this.restService.post('item/updatecategory', value);
  }

  deleteCategory(value: any): Observable<any> {
    return this.restService.post('item/deletecategory', value);
  }
  getAllUnits(): Observable<any> {
    return this.restService.get('item/getallunit');
  }

}
