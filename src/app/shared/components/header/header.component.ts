import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CartService } from '@core/services/cart.service';
import { map, Observable } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="header">
      <div class="container">
        <div class="header-content">
          <div class="logo">
            <h1>🛒 ShopHub</h1>
          </div>
          <nav class="nav">
            <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
              Browse Items
            </a>
            <a routerLink="/cart" routerLinkActive="active">
              Cart <span class="cart-badge" *ngIf="(cartItemCount$ | async) as count">{{ count }}</span>
            </a>
          </nav>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .header {
      background-color: var(--bg-white);
      border-bottom: 3px solid var(--primary-color);
      box-shadow: var(--shadow);
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 0;
    }

    .logo h1 {
      margin: 0;
      font-size: 1.75rem;
      color: var(--primary-color);
    }

    .nav {
      display: flex;
      gap: 2rem;
      align-items: center;

      a {
        text-decoration: none;
        color: var(--text-dark);
        font-weight: 600;
        font-size: 1rem;
        transition: color 0.3s ease;
        position: relative;
        display: flex;
        align-items: center;
        gap: 0.5rem;

        &:hover {
          color: var(--primary-color);
        }

        &.active {
          color: var(--primary-color);
          border-bottom: 3px solid var(--primary-color);
          padding-bottom: 0.5rem;
        }
      }
    }

    .cart-badge {
      background-color: var(--primary-color);
      color: white;
      border-radius: 50%;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
      font-weight: 700;
    }

    @media (max-width: 768px) {
      .logo h1 {
        font-size: 1.25rem;
      }

      .nav {
        gap: 1rem;

        a {
          font-size: 0.875rem;
        }
      }
    }
  `]
})
export class HeaderComponent implements OnInit {
  cartItemCount$: Observable<number>;

  constructor(private cartService: CartService) {
    this.cartItemCount$ = this.cartService.cartItems$.pipe(
      map(items => items.length)
    );
  }

  ngOnInit(): void {
    // Initialize cart item count stream
    this.cartItemCount$ = new Observable(observer => {
      this.cartService.cartItems$.subscribe(items => {
        observer.next(this.cartService.getCartItemCount());
      });
    });
  }
}
