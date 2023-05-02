import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MonographieListeComponent } from './monographie-liste.component';

describe('PeriodiqueListeComponent', () => {
  let component: MonographieListeComponent;
  let fixture: ComponentFixture<MonographieListeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MonographieListeComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MonographieListeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
