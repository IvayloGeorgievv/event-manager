import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminPerformersPage } from './admin-performers.page';

describe('AdminPerformersPage', () => {
  let component: AdminPerformersPage;
  let fixture: ComponentFixture<AdminPerformersPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPerformersPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminPerformersPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
