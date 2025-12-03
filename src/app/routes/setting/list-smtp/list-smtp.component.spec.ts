import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListSmtpComponent } from './list-smtp.component';

describe('ListSmtpComponent', () => {
  let component: ListSmtpComponent;
  let fixture: ComponentFixture<ListSmtpComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListSmtpComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListSmtpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
