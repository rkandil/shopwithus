import { Routes } from '@angular/router';
import { ShoppingCatalogueComponent } from './features/shopping-catalogue/shopping-catalogue.component';
import { ShoppingCartComponent } from './features/shopping-cart/shopping-cart.component';
import { CheckoutComponent } from './features/checkout/checkout.component';

export const routes: Routes = [
  { path: '', component: ShoppingCatalogueComponent },
  { path: 'cart', component: ShoppingCartComponent },
  { path: 'checkout', component: CheckoutComponent },
  { path: '**', redirectTo: '' }
];
