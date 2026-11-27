import { Routes } from '@angular/router';
import {HomePage} from './features/home/home.page';
import {NotFound} from './features/core-ui/pages/not-found/not-found';
import {EventCatalogPage} from './features/events/pages/event-catalog/event-catalog.page';
import {EventDetailsPage} from './features/events/pages/event-details/event-details.page';
import {SeatSelectionPage} from './features/ticketing/pages/seat-selection/seat-selection.page';
import {CheckoutPage} from './features/ticketing/pages/checkout/checkout.page';
import {adminGuard} from './core/guards/admin-guard';
import {AdminLayoutPage} from './features/admin/pages/admin-layout/admin-layout.page';
import {AdminEventsPage} from './features/admin/pages/admin-events/admin-events.page';
import {AdminVenuesPage} from './features/admin/pages/admin-venues/admin-venues.page';
import {AdminBuildingsPage} from './features/admin/pages/admin-buildings/admin-buildings.page';
import {AdminPerformersPage} from './features/admin/pages/admin-performers/admin-performers.page';
import {AdminUsersPage} from './features/admin/pages/admin-users/admin-users.page';
import {MyTicketsPage} from './features/ticketing/pages/my-tickets/my-tickets.page';
import {authGuard} from './core/guards/auth.guard-guard';
import {AdminEventSchedulesPage} from './features/admin/pages/admin-event-schedules/admin-event-schedules.page';

export const routes: Routes = [
  {
    path: '',
    component: HomePage,
    title: 'HomePage',
  },
  {
    path: 'events/:category',
    component: EventCatalogPage
  },
  {
    path: 'event/:id',
    component: EventDetailsPage
  },
  {
    path: 'event/:id/seat-selection',
    component: SeatSelectionPage
  },
  {
    path: 'event/:id/checkout',
    component: CheckoutPage,
    canActivate: [authGuard],
  },
  {
    path: 'my-tickets',
    component: MyTicketsPage,
    canActivate: [authGuard],
  },
  {
    path: 'admin',
    canActivate: [adminGuard, authGuard],
    component: AdminLayoutPage,
    children: [
      { path: '', redirectTo: 'events', pathMatch: 'full' },
      { path: 'events', component: AdminEventsPage },
      { path: 'events/:eventId/schedules', component: AdminEventSchedulesPage },
      { path: 'venues', component: AdminVenuesPage },
      { path: 'buildings', component: AdminBuildingsPage },
      { path: 'performers', component: AdminPerformersPage },
      { path: 'users', component: AdminUsersPage }
    ]
  },
  {
    path: '**',
    component: NotFound,
    title: 'Not Found',
  }
];
