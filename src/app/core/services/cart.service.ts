import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { CartItem, ShoppingItem } from './shopping.service';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartItems = new BehaviorSubject<CartItem[]>([]);
  public cartItems$ = this.cartItems.asObservable();

  constructor() {
    this.loadCartFromLocalStorage();
  }

  addToCart(item: ShoppingItem, quantity: number = 1): void {
    const currentCart = this.cartItems.value;
    const existingItem = currentCart.find(cartItem => cartItem.id === item.id);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      currentCart.push({ ...item, quantity });
    }

    this.cartItems.next([...currentCart]);
    this.saveCartToLocalStorage();
  }

  removeFromCart(itemId: number): void {
    const updatedCart = this.cartItems.value.filter(item => item.id !== itemId);
    this.cartItems.next(updatedCart);
    this.saveCartToLocalStorage();
  }

  updateQuantity(itemId: number, quantity: number): void {
    const currentCart = this.cartItems.value;
    const item = currentCart.find(cartItem => cartItem.id === itemId);

    if (item) {
      if (quantity <= 0) {
        this.removeFromCart(itemId);
      } else {
        item.quantity = quantity;
        this.cartItems.next([...currentCart]);
        this.saveCartToLocalStorage();
      }
    }
  }

  clearCart(): void {
    this.cartItems.next([]);
    this.saveCartToLocalStorage();
  }

  getCartItems(): CartItem[] {
    return this.cartItems.value;
  }

  getCartTotal(): number {
    return this.cartItems.value.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  getCartItemCount(): number {
    return this.cartItems.value.reduce((count, item) => count + item.quantity, 0);
  }

  private saveCartToLocalStorage(): void {
    localStorage.setItem('cart', JSON.stringify(this.cartItems.value));
  }

  private loadCartFromLocalStorage(): void {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        this.cartItems.next(JSON.parse(savedCart));
      } catch (e) {
        console.error('Error loading cart from localStorage', e);
        this.cartItems.next([]);
      }
    }
  }
}
