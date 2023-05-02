import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RevueConsulterComponent } from './revue-consulter.component';

describe('RevueConsulterComponent', () => {
  let component: RevueConsulterComponent;
  let fixture: ComponentFixture<RevueConsulterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RevueConsulterComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RevueConsulterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
