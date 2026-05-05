import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ShoppingItem } from '@core/services/shopping.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="product-card card">
      <div class="product-image">
        <img [src]="item.image" [alt]="item.name" />
        <div class="product-badge">
          <span class="badge">In Stock</span>
        </div>
      </div>
      <div class="product-content">
        <h4 class="product-name">{{ item.name }}</h4>
        <p class="product-description">{{ item.description }}</p>
        <div class="product-footer">
          <div class="price-section">
            <span class="price">$ {{ item.price.toFixed(2) }}</span>
          </div>
          <button class="btn btn-primary" (click)="onAddToCart()">
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .product-card {
      display: flex;
      flex-direction: column;
      height: 100%;
      overflow: hidden;
      transition: all 0.3s ease;

      &:hover {
        transform: translateY(-4px);
        box-shadow: var(--shadow-lg);
      }
    }

    .product-image {
      position: relative;
      width: 100%;
      padding-top: 50%;
      overflow: hidden;
      background-color: var(--bg-light);

      img {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.3s ease;
      }

      &:hover img {
        transform: scale(1.05);
      }
    }

    .product-badge {
      position: absolute;
      top: 1rem;
      right: 1rem;
      z-index: 10;
    }

    .product-content {
      padding: 1rem;
      display: flex;
      flex-direction: column;
      flex-grow: 1;
    }

    .product-name {
      font-size: 1rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
      color: var(--text-dark);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .product-description {
      font-size: 0.875rem;
      color: var(--text-gray);
      margin-bottom: 1rem;
      flex-grow: 1;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .product-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
    }

    .price-section {
      flex-grow: 1;
    }

    .price {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--primary-color);
    }

    .btn {
      flex-shrink: 0;
      white-space: nowrap;
    }
  `]
})
export class ProductCardComponent {
  @Input() item!: ShoppingItem;
  @Output() addToCart = new EventEmitter<ShoppingItem>();

  onAddToCart(): void {
    this.addToCart.emit(this.item);
  }
}
