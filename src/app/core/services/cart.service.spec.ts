import { TestBed } from '@angular/core/testing';
import { CartService } from './cart.service';
import { ShoppingItem } from './shopping.service';

describe('CartService', () => {
  let service: CartService;

  const mockItem: ShoppingItem = {
    id: 1,
    name: 'Test Product',
    price: 99.99,
    description: 'Test description',
    published: '2024-01-15',
    image: 'https://example.com/image.jpg',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CartService);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should add item to cart', (done) => {
    service.addToCart(mockItem, 1);

    service.cartItems$.subscribe((items) => {
      expect(items.length).toBe(1);
      expect(items[0].id).toBe(mockItem.id);
      expect(items[0].quantity).toBe(1);
      done();
    });
  });

  it('should increase quantity if item already exists', (done) => {
    service.addToCart(mockItem, 1);
    service.addToCart(mockItem, 2);

    service.cartItems$.subscribe((items) => {
      expect(items.length).toBe(1);
      expect(items[0].quantity).toBe(3);
      done();
    });
  });

  it('should remove item from cart', (done) => {
    service.addToCart(mockItem, 1);
    service.removeFromCart(mockItem.id);

    service.cartItems$.subscribe((items) => {
      expect(items.length).toBe(0);
      done();
    });
  });

  it('should update item quantity', (done) => {
    service.addToCart(mockItem, 1);
    service.updateQuantity(mockItem.id, 5);

    service.cartItems$.subscribe((items) => {
      expect(items[0].quantity).toBe(5);
      done();
    });
  });

  it('should remove item if quantity is 0', (done) => {
    service.addToCart(mockItem, 1);
    service.updateQuantity(mockItem.id, 0);

    service.cartItems$.subscribe((items) => {
      expect(items.length).toBe(0);
      done();
    });
  });

  it('should clear cart', (done) => {
    service.addToCart(mockItem, 1);
    service.addToCart({ ...mockItem, id: 2 }, 1);
    service.clearCart();

    service.cartItems$.subscribe((items) => {
      expect(items.length).toBe(0);
      done();
    });
  });

  it('should calculate cart total correctly', () => {
    service.addToCart(mockItem, 2);
    service.addToCart({ ...mockItem, id: 2, price: 50 }, 1);

    const total = service.getCartTotal();
    expect(total).toBe(mockItem.price * 2 + 50);
  });

  it('should calculate cart item count correctly', () => {
    service.addToCart(mockItem, 2);
    service.addToCart({ ...mockItem, id: 2 }, 3);

    const count = service.getCartItemCount();
    expect(count).toBe(5);
  });

  it('should save cart to localStorage', () => {
    service.addToCart(mockItem, 1);

    const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
    expect(savedCart.length).toBe(1);
    expect(savedCart[0].id).toBe(mockItem.id);
  });

  it('should load cart from localStorage on initialization', () => {
    const cartData = [{ ...mockItem, quantity: 2 }];
    localStorage.setItem('cart', JSON.stringify(cartData));

    const newService = new CartService();
    expect(newService.getCartItems().length).toBe(1);
    expect(newService.getCartItems()[0].quantity).toBe(2);
  });
});
