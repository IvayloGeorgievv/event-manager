import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminEventSchedulesPage } from './admin-event-schedules.page';

describe('AdminEventSchedulesPage', () => {
  let component: AdminEventSchedulesPage;
  let fixture: ComponentFixture<AdminEventSchedulesPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminEventSchedulesPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminEventSchedulesPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
