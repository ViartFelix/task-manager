import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskTableLineComponent } from './task-table-line.component';
import {TestProviders} from "../../../test/test-providers";

describe('TaskTableLineComponent', () => {
  let component: TaskTableLineComponent;
  let fixture: ComponentFixture<TaskTableLineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskTableLineComponent],
      providers: [...TestProviders],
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
