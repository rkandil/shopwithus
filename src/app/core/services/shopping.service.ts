import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';

export interface ShoppingItem {
  id: number;
  name: string;
  price: number;
  description: string;
  published: string;
  image: string;
}

export interface CartItem extends ShoppingItem {
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class ShoppingService {
  private apiUrl = 'http://localhost:3000/shopping-items';

  constructor(private http: HttpClient) {}

  getItems(searchTerm: string = '', page: number = 1, limit: number = 12): Observable<ShoppingItem[]> {
    let params = new HttpParams()
      .set('_page', page.toString())
      .set('_per_page', limit.toString());

    if (searchTerm.trim()) {
      params = params.set('q', searchTerm);
    }

    return this.http.get< unknown  >(this.apiUrl, { params }).pipe(map(response  => (response as { data: ShoppingItem[] }).data));
  }

  getItemById(id: number): Observable<ShoppingItem> {
    return this.http.get<ShoppingItem>(`${this.apiUrl}/${id}`);
  }

  searchItems(searchTerm: string, page: number = 1, limit: number = 12): Observable<ShoppingItem[]> {
    return this.getItems(searchTerm, page, limit);
  }
}
