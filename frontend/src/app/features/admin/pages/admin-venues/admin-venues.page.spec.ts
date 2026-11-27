import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminVenuesPage } from './admin-venues.page';

describe('AdminVenuesPage', () => {
  let component: AdminVenuesPage;
  let fixture: ComponentFixture<AdminVenuesPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminVenuesPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminVenuesPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
