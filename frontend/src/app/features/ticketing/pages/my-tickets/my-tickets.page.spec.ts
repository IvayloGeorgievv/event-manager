import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MyTicketsPage } from './my-tickets.page';

describe('MyTicketsPage', () => {
  let component: MyTicketsPage;
  let fixture: ComponentFixture<MyTicketsPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyTicketsPage],
    }).compileComponents();

    fixture = TestBed.createComponent(MyTicketsPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
