import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductCardComponent } from './product-card.component';
import { ShoppingItem } from '@core/services/shopping.service';

describe('ProductCardComponent', () => {
  let component: ProductCardComponent;
  let fixture: ComponentFixture<ProductCardComponent>;

  const mockItem: ShoppingItem = {
    id: 1,
    name: 'Test Product',
    price: 99.99,
    description: 'Test description',
    published: '2024-01-15',
    image: 'https://example.com/image.jpg',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductCardComponent);
    component = fixture.componentInstance;
    component.item = mockItem;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display product name', () => {
    const nameElement = fixture.nativeElement.querySelector('.product-name');
    expect(nameElement.textContent).toContain(mockItem.name);
  });

  it('should display product price', () => {
    const priceElement = fixture.nativeElement.querySelector('.price');
    expect(priceElement.textContent).toContain(mockItem.price.toFixed(2));
  });

  it('should display product description', () => {
    const descElement = fixture.nativeElement.querySelector('.product-description');
    expect(descElement.textContent).toContain(mockItem.description);
  });

  it('should display product image', () => {
    const imgElement = fixture.nativeElement.querySelector('img');
    expect(imgElement.src).toBe(mockItem.image);
    expect(imgElement.alt).toBe(mockItem.name);
  });

  it('should emit addToCart event when button is clicked', (done) => {
    component.addToCart.subscribe((item) => {
      expect(item).toEqual(mockItem);
      done();
    });

    const button = fixture.nativeElement.querySelector('button');
    button.click();
  });

  it('should apply correct styles to card', () => {
    const card = fixture.nativeElement.querySelector('.product-card');
    expect(card.classList.contains('card')).toBe(true);
  });
});
