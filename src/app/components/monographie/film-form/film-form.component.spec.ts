import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FilmConsulterComponent } from './film-consulter.component';

describe('FilmConsulterComponent', () => {
  let component: FilmConsulterComponent;
  let fixture: ComponentFixture<FilmConsulterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FilmConsulterComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FilmConsulterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
