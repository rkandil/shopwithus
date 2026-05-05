import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ShoppingService, ShoppingItem } from '@core/services/shopping.service';
import { CartService } from '@core/services/cart.service';
import { ProductCardComponent } from '@shared/components/product-card/product-card.component';
import { Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-shopping-catalogue',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductCardComponent],
  template: `

    {{loading}}
    <div class="catalogue-container">
      <div class="container">
        <!-- Search Section -->
        <div class="search-section">
          <div class="search-box">
            <input
              type="text"
              [(ngModel)]="searchTerm"
              (input)="onSearchChange($event)"
              placeholder="Search for products..."
              class="search-input"
            />
            <button class="btn btn-primary" (click)="performSearch()">Search</button>
          </div>
        </div>

        <!-- Loading State -->
        <div *ngIf="loading" class="loading-container">
          <div class="loading"></div>
          <p>Loading products...</p>
        </div>

        <!-- Empty State -->
        <div *ngIf="!loading && items.length === 0" class="empty-state">
          <h2>No products found</h2>
          <p>Try adjusting your search criteria or browse all items</p>
          <button class="btn btn-primary" (click)="clearSearch()">Clear Search</button>
        </div>

        <!-- Products Grid -->
        <div *ngIf="!loading && items.length > 0" class="products-grid">
          <app-product-card
            *ngFor="let item of items"
            [item]="item"
            (addToCart)="addToCart($event)"
          ></app-product-card>
        </div>

        <!-- Pagination -->
        <div *ngIf="!loading && items.length > 0" class="pagination">
          <button
            class="btn btn-outline"
            [disabled]="currentPage === 1"
            (click)="previousPage()"
          >
            Previous
          </button>
          <span class="page-info">Page {{ currentPage }}</span>
          <button
            class="btn btn-outline"
            [disabled]="items.length < itemsPerPage"
            (click)="nextPage()"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .catalogue-container {
      padding: 2rem 0;
      min-height: 100vh;
    }

    .search-section {
      background-color: var(--bg-white);
      padding: 2rem;
      border-radius: 0.5rem;
      box-shadow: var(--shadow);
      margin-bottom: 2rem;
    }

    .search-box {
      display: flex;
      gap: 1rem;
      align-items: center;

      @media (max-width: 768px) {
        flex-direction: column;
      }
    }

    .search-input {
      flex-grow: 1;
      padding: 0.75rem 1rem;
      border: 2px solid var(--border-light);
      border-radius: 0.25rem;
      font-size: 1rem;
      transition: all 0.3s ease;

      &:focus {
        outline: none;
        border-color: var(--primary-color);
        box-shadow: 0 0 0 3px rgba(229, 50, 56, 0.1);
      }

      @media (max-width: 768px) {
        width: 100%;
      }
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 4rem 2rem;
      gap: 1rem;

      p {
        font-size: 1.125rem;
        color: var(--text-gray);
      }
    }

    .empty-state {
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

    .products-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;

      @media (max-width: 1280px) {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }

      @media (max-width: 1024px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      @media (max-width: 768px) {
        grid-template-columns: repeat(1, minmax(0, 1fr));
      }
    }

    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 1rem;
      margin-top: 2rem;
      padding: 2rem;
      background-color: var(--bg-white);
      border-radius: 0.5rem;
      box-shadow: var(--shadow);
    }

    .page-info {
      font-weight: 600;
      color: var(--text-dark);
      min-width: 80px;
      text-align: center;
    }
  `],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class ShoppingCatalogueComponent implements OnInit, OnDestroy {
  items: ShoppingItem[] = [];
  searchTerm: string = '';
  currentPage: number = 1;
  itemsPerPage: number = 12;
  loading: boolean = false;

  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  constructor(
    private shoppingService: ShoppingService,
    private cartService: CartService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Load initial items
    this.loadItems();

    // Handle search with debounce
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(term => {
      this.currentPage = 1;
      this.performSearch();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadItems(): void {
    this.loading = true;
    this.shoppingService.getItems(this.searchTerm, this.currentPage, this.itemsPerPage)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.items = data;
          this.loading = false;
        },
        error: (err) => {
          console.error('Error loading items:', err);
          this.loading = false;
        }
      });
  }

  onSearchChange(event: any): void {
    this.searchSubject.next(this.searchTerm);
  }

  performSearch(): void {
    this.loadItems();
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.currentPage = 1;
    this.loadItems();
  }

  nextPage(): void {
    this.currentPage++;
    this.loadItems();
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadItems();
    }
  }

  addToCart(item: ShoppingItem): void {
    this.cartService.addToCart(item, 1);
    // Show a simple notification (can be enhanced)
    alert(`${item.name} added to cart!`);
  }
}
