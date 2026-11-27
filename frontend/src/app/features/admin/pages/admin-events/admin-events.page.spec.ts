import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminEventsPage } from './admin-events.page';

describe('AdminEventsPage', () => {
  let component: AdminEventsPage;
  let fixture: ComponentFixture<AdminEventsPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminEventsPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminEventsPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
