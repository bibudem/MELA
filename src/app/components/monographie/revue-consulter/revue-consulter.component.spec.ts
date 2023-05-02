import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RevueFormComponent } from './revue-consulter.component';

describe('RevueFormComponent', () => {
  let component: RevueFormComponent;
  let fixture: ComponentFixture<RevueFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RevueFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RevueFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
