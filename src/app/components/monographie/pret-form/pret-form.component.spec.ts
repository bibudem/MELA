import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PretFormComponent } from './pret-form.component';

describe('PretFormComponent', () => {
  let component: PretFormComponent;
  let fixture: ComponentFixture<PretFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PretFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PretFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
