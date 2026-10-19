import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskRessourceFormComponent } from './task-ressource-form.component';
import {TestProviders} from "../../../test/test-providers";

describe('TaskCreateFormComponent', () => {
  let component: TaskRessourceFormComponent;
  let fixture: ComponentFixture<TaskRessourceFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskRessourceFormComponent],
      providers: [...TestProviders],
    })
    .compileComponents();

    fixture = TestBed.createComponent(TaskRessourceFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
