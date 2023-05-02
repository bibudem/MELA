import { ComponentFixture, TestBed } from '@angular/core/testing';

import {MiseFilmsComponent} from "./importation-films.component.component";


describe('MiseFilmsComponent', () => {
  let component: MiseFilmsComponent;
  let fixture: ComponentFixture<MiseFilmsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MiseFilmsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MiseFilmsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
