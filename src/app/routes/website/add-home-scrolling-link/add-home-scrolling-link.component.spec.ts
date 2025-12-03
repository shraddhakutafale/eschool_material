import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddHomeScrollingLinkComponent } from './add-home-scrolling-link.component';

describe('AddHomeScrollingLinkComponent', () => {
  let component: AddHomeScrollingLinkComponent;
  let fixture: ComponentFixture<AddHomeScrollingLinkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddHomeScrollingLinkComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddHomeScrollingLinkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
