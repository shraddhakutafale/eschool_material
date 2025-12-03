import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImportExcelsComponent } from './import-excels.component';

describe('ImportExcelsComponent', () => {
  let component: ImportExcelsComponent;
  let fixture: ComponentFixture<ImportExcelsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImportExcelsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ImportExcelsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
