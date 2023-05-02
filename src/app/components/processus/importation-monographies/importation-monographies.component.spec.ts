import { ComponentFixture, TestBed } from '@angular/core/testing';

import {MiseMonographiesComponent} from "./importation-monographies.component.component";

describe('MiseMonographiesComponent', () => {
  let component: MiseMonographiesComponent;
  let fixture: ComponentFixture<MiseMonographiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MiseMonographiesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MiseMonographiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
