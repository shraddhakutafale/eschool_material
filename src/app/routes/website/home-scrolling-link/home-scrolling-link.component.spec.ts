import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeScrollingLinkComponent } from './home-scrolling-link.component';

describe('HomeScrollingLinkComponent', () => {
  let component: HomeScrollingLinkComponent;
  let fixture: ComponentFixture<HomeScrollingLinkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeScrollingLinkComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeScrollingLinkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
