import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PretConsulterComponent } from './pret-consulter.component';

describe('PretConsulterComponent', () => {
  let component: PretConsulterComponent;
  let fixture: ComponentFixture<PretConsulterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PretConsulterComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PretConsulterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
