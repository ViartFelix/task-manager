import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskUpdatePageComponent } from './task-update-page.component';
import {TestProviders} from "../../test/test-providers";

describe('TaskUpdatePageComponent', () => {
  let component: TaskUpdatePageComponent;
  let fixture: ComponentFixture<TaskUpdatePageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskUpdatePageComponent],
      providers: [...TestProviders],
    })
    .compileComponents();

    fixture = TestBed.createComponent(TaskUpdatePageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
