import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminBuildingsPage } from './admin-buildings.page';

describe('AdminBuildingsPage', () => {
  let component: AdminBuildingsPage;
  let fixture: ComponentFixture<AdminBuildingsPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminBuildingsPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminBuildingsPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
