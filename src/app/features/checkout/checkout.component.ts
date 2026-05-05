import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CartService } from '@core/services/cart.service';
import { Observable } from 'rxjs';
import { CartItem } from '@app/core/services/shopping.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="checkout-container">
      <div class="container">
        <h1>Checkout</h1>

        <div *ngIf="(cartItems$ | async)?.length === 0" class="empty-checkout">
          <h2>Your cart is empty</h2>
          <p>Add items to your cart before checking out</p>
          <a routerLink="/" class="btn btn-primary">Continue Shopping</a>
        </div>

        <div *ngIf="(cartItems$ | async)?.length! > 0" class="checkout-content">
          <!-- Checkout Form -->
          <div class="checkout-form">
            <div class="form-section">
              <h2>Shipping Address</h2>
              <div class="form-group">
                <label>Full Name *</label>
                <input [(ngModel)]="orderData.fullName" type="text" required />
              </div>
              <div class="form-group">
                <label>Email *</label>
                <input [(ngModel)]="orderData.email" type="email" required />
              </div>
              <div class="form-group">
                <label>Address *</label>
                <input [(ngModel)]="orderData.address" type="text" required />
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>City *</label>
                  <input [(ngModel)]="orderData.city" type="text" required />
                </div>
                <div class="form-group">
                  <label>State *</label>
                  <input [(ngModel)]="orderData.state" type="text" required />
                </div>
                <div class="form-group">
                  <label>ZIP Code *</label>
                  <input [(ngModel)]="orderData.zipCode" type="text" required />
                </div>
              </div>
            </div>

            <div class="form-section">
              <h2>Payment Information</h2>
              <div class="form-group">
                <label>Cardholder Name *</label>
                <input [(ngModel)]="orderData.cardholderName" type="text" required />
              </div>
              <div class="form-group">
                <label>Card Number *</label>
                <input [(ngModel)]="orderData.cardNumber" type="text" placeholder="1234 5678 9012 3456" required />
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>Expiry Date *</label>
                  <input [(ngModel)]="orderData.expiryDate" type="text" placeholder="MM/YY" required />
                </div>
                <div class="form-group">
                  <label>CVV *</label>
                  <input [(ngModel)]="orderData.cvv" type="text" placeholder="123" required />
                </div>
              </div>
            </div>

            <div class="form-actions">
              <button class="btn btn-outline" routerLink="/cart">Back to Cart</button>
              <button class="btn btn-primary" (click)="completeOrder()" [disabled]="!isFormValid()">
                {{ isProcessing ? 'Processing...' : 'Place Order' }}
              </button>
            </div>
          </div>

          <!-- Order Summary -->
          <div class="order-summary">
            <h2>Order Summary</h2>
            <div class="summary-items">
              <div *ngFor="let item of cartItems$ | async" class="summary-item">
                <div class="item-name">
                  <span>{{ item.name }}</span>
                  <span class="item-qty">x{{ item.quantity }}</span>
                </div>
                <span class="item-price">$ {{ (item.price * item.quantity).toFixed(2) }}</span>
              </div>
            </div>

            <div class="summary-totals">
              <div class="summary-row">
                <span>Subtotal:</span>
                <span>$ {{ getCartTotal().toFixed(2) }}</span>
              </div>
              <div class="summary-row">
                <span>Shipping:</span>
                <span>FREE</span>
              </div>
              <div class="summary-row">
                <span>Tax (10%):</span>
                <span>$ {{ (getCartTotal() * 0.1).toFixed(2) }}</span>
              </div>
              <div class="summary-row total">
                <span>Total:</span>
                <span>$ {{ (getCartTotal() * 1.1).toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .checkout-container {
      padding: 2rem 0;
      min-height: 100vh;
    }

    h1 {
      margin-bottom: 2rem;
    }

    .empty-checkout {
      background-color: var(--bg-white);
      padding: 3rem 2rem;
      border-radius: 0.5rem;
      text-align: center;
      box-shadow: var(--shadow);

      h2 {
        color: var(--text-gray);
        margin-bottom: 1rem;
      }

      p {
        margin-bottom: 1.5rem;
      }
    }

    .checkout-content {
      display: grid;
      grid-template-columns: 1fr 350px;
      gap: 2rem;

      @media (max-width: 1024px) {
        grid-template-columns: 1fr;
      }
    }

    .checkout-form {
      background-color: var(--bg-white);
      border-radius: 0.5rem;
      box-shadow: var(--shadow);
      overflow: hidden;
    }

    .form-section {
      padding: 2rem;
      border-bottom: 1px solid var(--border-light);

      &:last-of-type {
        border-bottom: none;
      }

      h2 {
        font-size: 1.25rem;
        margin-bottom: 1.5rem;
        padding-bottom: 1rem;
        border-bottom: 2px solid var(--border-light);
      }
    }

    .form-group {
      margin-bottom: 1rem;

      label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 600;
        color: var(--text-dark);
      }

      input {
        width: 100%;
        padding: 0.75rem;
        border: 1px solid var(--border-light);
        border-radius: 0.25rem;
        font-size: 1rem;
        transition: all 0.3s ease;

        &:focus {
          outline: none;
          border-color: var(--primary-color);
          box-shadow: 0 0 0 3px rgba(229, 50, 56, 0.1);
        }
      }
    }

    .form-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;

      @media (max-width: 768px) {
        grid-template-columns: 1fr;
      }
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      padding: 2rem;
      background-color: var(--bg-light);
      justify-content: flex-end;

      @media (max-width: 768px) {
        flex-direction: column;
      }

      .btn {
        flex: 1;

        @media (min-width: 769px) {
          flex: auto;
        }
      }
    }

    .order-summary {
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

    .summary-items {
      margin-bottom: 1.5rem;
      max-height: 300px;
      overflow-y: auto;
    }

    .summary-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 0;
      border-bottom: 1px solid var(--border-light);

      &:last-child {
        border-bottom: none;
      }
    }

    .item-name {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-grow: 1;
    }

    .item-qty {
      font-size: 0.875rem;
      color: var(--text-gray);
      background-color: var(--bg-light);
      padding: 0.25rem 0.5rem;
      border-radius: 0.25rem;
    }

    .item-price {
      font-weight: 700;
      color: var(--primary-color);
    }

    .summary-totals {
      border-top: 2px solid var(--border-light);
      padding-top: 1rem;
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
        margin-top: 0.5rem;

        span:last-child {
          color: var(--primary-color);
        }
      }
    }
  `]
})
export class CheckoutComponent implements OnInit {
  cartItems$: Observable<CartItem[]>;
  isProcessing: boolean = false;

  orderData = {
    fullName: '',
    email: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    cardholderName: '',
    cardNumber: '',
    expiryDate: '',
    cvv: ''
  };

  constructor(private cartService: CartService) {
    this.cartItems$ = this.cartService.cartItems$;
  }

  ngOnInit(): void {}

  isFormValid(): boolean {
    return !!(
      this.orderData.fullName &&
      this.orderData.email &&
      this.orderData.address &&
      this.orderData.city &&
      this.orderData.state &&
      this.orderData.zipCode &&
      this.orderData.cardholderName &&
      this.orderData.cardNumber &&
      this.orderData.expiryDate &&
      this.orderData.cvv
    );
  }

  completeOrder(): void {
    if (!this.isFormValid()) {
      alert('Please fill in all required fields');
      return;
    }

    this.isProcessing = true;

    // Simulate payment processing
    setTimeout(() => {
      alert(`Order placed successfully! Your order has been confirmed. An email confirmation has been sent to ${this.orderData.email}`);
      this.cartService.clearCart();
      this.isProcessing = false;
      // Redirect to home page
      window.location.href = '/';
    }, 2000);
  }

  getCartTotal(): number {
    return this.cartService.getCartTotal();
  }
}
