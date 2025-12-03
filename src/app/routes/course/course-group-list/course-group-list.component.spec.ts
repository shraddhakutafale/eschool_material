import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CourseGroupListComponent } from './course-group-list.component';

describe('CourseGroupListComponent', () => {
  let component: CourseGroupListComponent;
  let fixture: ComponentFixture<CourseGroupListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CourseGroupListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CourseGroupListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
