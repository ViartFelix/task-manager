import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InputErrorDisplayComponent } from './input-error-display.component';
import {TestProviders} from "../../../test/test-providers";

describe('InputErrorDisplayComponent', () => {
  let component: InputErrorDisplayComponent;
  let fixture: ComponentFixture<InputErrorDisplayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InputErrorDisplayComponent],
      providers: [...TestProviders],
    })
    .compileComponents();

    fixture = TestBed.createComponent(InputErrorDisplayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
