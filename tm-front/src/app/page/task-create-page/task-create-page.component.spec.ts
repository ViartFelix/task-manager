import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskCreatePageComponent } from './task-create-page.component';
import {TestProviders} from "../../test/test-providers";

describe('TaskCreatePageComponent', () => {
  let component: TaskCreatePageComponent;
  let fixture: ComponentFixture<TaskCreatePageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskCreatePageComponent],
      providers: [...TestProviders],
    })
    .compileComponents();

    fixture = TestBed.createComponent(TaskCreatePageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
