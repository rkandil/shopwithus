import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ShoppingService, ShoppingItem } from './shopping.service';

describe('ShoppingService', () => {
  let service: ShoppingService;
  let httpMock: HttpTestingController;

  const mockItems: ShoppingItem[] = [
    {
      id: 1,
      name: 'Product 1',
      price: 99.99,
      description: 'Description 1',
      published: '2024-01-15',
      image: 'https://example.com/1.jpg',
    },
    {
      id: 2,
      name: 'Product 2',
      price: 199.99,
      description: 'Description 2',
      published: '2024-01-15',
      image: 'https://example.com/2.jpg',
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ShoppingService],
    });

    service = TestBed.inject(ShoppingService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch items with pagination', () => {
    const page = 1;
    const limit = 12;

    service.getItems('', page, limit).subscribe((items) => {
      expect(items.length).toBe(2);
      expect(items[0].id).toBe(1);
    });

    const req = httpMock.expectOne((request) => {
      return (
        request.url === 'http://localhost:3000/shopping-items' &&
        request.params.get('_page') === '1' &&
        request.params.get('_limit') === '12'
      );
    });

    expect(req.request.method).toBe('GET');
    req.flush(mockItems);
  });

  it('should fetch items with search term', () => {
    const searchTerm = 'snowboard';

    service.getItems(searchTerm).subscribe((items) => {
      expect(items.length).toBe(2);
    });

    const req = httpMock.expectOne((request) => {
      return (
        request.url === 'http://localhost:3000/shopping-items' &&
        request.params.get('q') === searchTerm
      );
    });

    expect(req.request.method).toBe('GET');
    req.flush(mockItems);
  });

  it('should fetch item by id', () => {
    const itemId = 1;

    service.getItemById(itemId).subscribe((item) => {
      expect(item.id).toBe(1);
      expect(item.name).toBe('Product 1');
    });

    const req = httpMock.expectOne(`http://localhost:3000/shopping-items/${itemId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockItems[0]);
  });

  it('should search items', () => {
    const searchTerm = 'board';

    service.searchItems(searchTerm).subscribe((items) => {
      expect(items.length).toBe(2);
    });

    const req = httpMock.expectOne((request) => {
      return (
        request.url === 'http://localhost:3000/shopping-items' &&
        request.params.get('q') === searchTerm
      );
    });

    expect(req.request.method).toBe('GET');
    req.flush(mockItems);
  });

  it('should handle empty search results', () => {
    service.getItems('nonexistent').subscribe((items) => {
      expect(items.length).toBe(0);
    });

    const req = httpMock.expectOne((request) => {
      return request.url === 'http://localhost:3000/shopping-items';
    });

    req.flush([]);
  });
});
