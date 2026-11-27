import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EventCatalogPage } from './event-catalog.page';

describe('EventCatalogPage', () => {
  let component: EventCatalogPage;
  let fixture: ComponentFixture<EventCatalogPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventCatalogPage],
    }).compileComponents();

    fixture = TestBed.createComponent(EventCatalogPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
