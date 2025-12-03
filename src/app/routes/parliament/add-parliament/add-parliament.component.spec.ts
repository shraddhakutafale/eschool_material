import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddParliamentComponent } from './add-parliament.component';

describe('AddParliamentComponent', () => {
  let component: AddParliamentComponent;
  let fixture: ComponentFixture<AddParliamentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddParliamentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddParliamentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
