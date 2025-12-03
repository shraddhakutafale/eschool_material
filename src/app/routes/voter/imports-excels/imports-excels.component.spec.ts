import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImportsExcelsComponent } from './imports-excels.component';

describe('ImportsExcelsComponent', () => {
  let component: ImportsExcelsComponent;
  let fixture: ComponentFixture<ImportsExcelsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImportsExcelsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ImportsExcelsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
