import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CartService } from '@core/services/cart.service';
import { Observable } from 'rxjs';
import { CartItem } from '@app/core/services/shopping.service';

@Component({
  selector: 'app-shopping-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="cart-container">
      <div class="container">
        <h1>Shopping Cart</h1>

        <!-- Empty Cart -->
        <div *ngIf="(cartItems$ | async)?.length === 0" class="empty-cart">
          <div class="empty-cart-content">
            <h2>Your cart is empty</h2>
            <p>Start shopping to add items to your cart</p>
            <a routerLink="/" class="btn btn-primary">Continue Shopping</a>
          </div>
        </div>

        <!-- Cart Items -->
        <div *ngIf="(cartItems$ | async)?.length! > 0" class="cart-content">
          <div class="cart-items">
            <div class="cart-header">
              <span>Product</span>
              <span class="text-center">Price</span>
              <span class="text-center">Quantity</span>
              <span class="text-center">Total</span>
              <span></span>
            </div>

            <div *ngFor="let item of cartItems$ | async" class="cart-item-row">
              <div class="item-info">
                <img [src]="item.image" [alt]="item.name" class="item-image" />
                <div class="item-details">
                  <h4>{{ item.name }}</h4>
                  <p>{{ item.description }}</p>
                </div>
              </div>
              <div class="item-price text-center">
                <span class="price">$ {{ item.price.toFixed(2) }}</span>
              </div>
              <div class="item-quantity text-center">
                <input
                  type="number"
                  [(ngModel)]="item.quantity"
                  (change)="updateQuantity(item.id, item.quantity)"
                  min="1"
                  max="999"
                  class="quantity-input"
                />
              </div>
              <div class="item-total text-center">
                <span class="price">$ {{ (item.price * item.quantity).toFixed(2) }}</span>
              </div>
              <div class="item-action">
                <button
                  class="btn btn-outline"
                  (click)="removeFromCart(item.id)"
                  title="Remove item"
                >
                  ✕
                </button>
              </div>
            </div>
          </div>

          <!-- Cart Summary -->
          <div class="cart-summary">
            <h2>Order Summary</h2>
            <div class="summary-row">
              <span>Subtotal:</span>
              <span>$ {{ getCartTotal().toFixed(2) }}</span>
            </div>
            <div class="summary-row">
              <span>Shipping:</span>
              <span>FREE</span>
            </div>
            <div class="summary-row">
              <span>Tax (estimated):</span>
              <span>$ {{ (getCartTotal() * 0.1).toFixed(2) }}</span>
            </div>
            <div class="summary-row total">
              <span>Total:</span>
              <span>$ {{ (getCartTotal() * 1.1).toFixed(2) }}</span>
            </div>
            <button class="btn btn-primary btn-block" routerLink="/checkout">
              Proceed to Checkout
            </button>
            <button class="btn btn-outline btn-block" routerLink="/">
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .cart-container {
      padding: 2rem 0;
      min-height: 100vh;
    }

    h1 {
      margin-bottom: 2rem;
    }

    .empty-cart {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 400px;
    }

    .empty-cart-content {
      text-align: center;
      background-color: var(--bg-white);
      padding: 3rem 2rem;
      border-radius: 0.5rem;
      box-shadow: var(--shadow);

      h2 {
        color: var(--text-gray);
        margin-bottom: 1rem;
      }

      p {
        margin-bottom: 1.5rem;
      }
    }

    .cart-content {
      display: grid;
      grid-template-columns: 1fr 350px;
      gap: 2rem;

      @media (max-width: 1024px) {
        grid-template-columns: 1fr;
      }
    }

    .cart-items {
      background-color: var(--bg-white);
      border-radius: 0.5rem;
      box-shadow: var(--shadow);
      overflow: hidden;
    }

    .cart-header {
      display: grid;
      grid-template-columns: 1.5fr 100px 120px 100px 60px;
      gap: 1rem;
      padding: 1rem;
      background-color: var(--bg-light);
      border-bottom: 2px solid var(--border-light);
      font-weight: 700;

      @media (max-width: 768px) {
        display: none;
      }
    }

    .cart-item-row {
      display: grid;
      grid-template-columns: 1.5fr 100px 120px 100px 60px;
      gap: 1rem;
      padding: 1rem;
      border-bottom: 1px solid var(--border-light);
      align-items: center;
      transition: background-color 0.3s ease;

      &:hover {
        background-color: var(--bg-light);
      }

      &:last-child {
        border-bottom: none;
      }

      @media (max-width: 768px) {
        grid-template-columns: 1fr;
        gap: 1.5rem;
      }
    }

    .item-info {
      display: flex;
      gap: 1rem;
      align-items: flex-start;
    }

    .item-image {
      width: 80px;
      height: 80px;
      object-fit: cover;
      border-radius: 0.25rem;
    }

    .item-details {
      flex-grow: 1;

      h4 {
        margin-bottom: 0.5rem;
      }

      p {
        font-size: 0.875rem;
        color: var(--text-gray);
      }
    }

    .item-price,
    .item-quantity,
    .item-total {
      @media (max-width: 768px) {
        display: flex;
        justify-content: space-between;
        align-items: center;

        &::before {
          content: attr(data-label);
          font-weight: 600;
        }
      }
    }

    .text-center {
      text-align: center;
    }

    .quantity-input {
      width: 60px;
      padding: 0.5rem;
      border: 1px solid var(--border-light);
      border-radius: 0.25rem;
      text-align: center;
      font-weight: 600;
    }

    .item-action {
      display: flex;
      justify-content: center;

      .btn {
        padding: 0.5rem 0.75rem;
        font-size: 1rem;
      }
    }

    .cart-summary {
      background-color: var(--bg-white);
      padding: 1.5rem;
      border-radius: 0.5rem;
      box-shadow: var(--shadow);
      height: fit-content;
      position: sticky;
      top: 100px;

      h2 {
        font-size: 1.25rem;
        margin-bottom: 1rem;
        padding-bottom: 1rem;
        border-bottom: 2px solid var(--border-light);
      }

      @media (max-width: 1024px) {
        position: static;
      }
    }

    .summary-row {
      display: flex;
      justify-content: space-between;
      padding: 0.75rem 0;
      font-size: 0.95rem;
      color: var(--text-gray);

      &.total {
        font-weight: 700;
        font-size: 1.125rem;
        color: var(--text-dark);
        padding: 1rem 0;
        border-top: 2px solid var(--border-light);
        border-bottom: 2px solid var(--border-light);
        margin: 1rem 0;

        span:last-child {
          color: var(--primary-color);
        }
      }
    }

    .btn-block {
      width: 100%;
      margin-top: 1rem;

      &:first-of-type {
        margin-top: 1.5rem;
      }
    }

    .price {
      font-weight: 700;
      color: var(--primary-color);
    }
  `]
})
export class ShoppingCartComponent implements OnInit {
  cartItems$: Observable<CartItem[]>;

  constructor(private cartService: CartService) {
    this.cartItems$ = this.cartService.cartItems$;
  }

  ngOnInit(): void {}

  updateQuantity(itemId: number, quantity: number): void {
    this.cartService.updateQuantity(itemId, quantity);
  }

  removeFromCart(itemId: number): void {
    this.cartService.removeFromCart(itemId);
  }

  getCartTotal(): number {
    return this.cartService.getCartTotal();
  }
}
