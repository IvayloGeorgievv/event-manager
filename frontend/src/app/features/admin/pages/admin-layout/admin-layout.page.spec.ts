import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminLayoutPage } from './admin-layout.page';

describe('AdminLayoutPage', () => {
  let component: AdminLayoutPage;
  let fixture: ComponentFixture<AdminLayoutPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminLayoutPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminLayoutPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
