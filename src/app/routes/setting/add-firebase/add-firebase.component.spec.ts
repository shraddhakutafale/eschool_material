import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddFirebaseComponent } from './add-firebase.component';

describe('AddFirebaseComponent', () => {
  let component: AddFirebaseComponent;
  let fixture: ComponentFixture<AddFirebaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddFirebaseComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddFirebaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
