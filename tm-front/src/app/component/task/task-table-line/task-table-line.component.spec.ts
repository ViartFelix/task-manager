import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskTableLineComponent } from './task-table-line.component';

describe('TaskTableLineComponent', () => {
  let component: TaskTableLineComponent;
  let fixture: ComponentFixture<TaskTableLineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskTableLineComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TaskTableLineComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
