import { ComponentFixture, TestBed } from '@angular/core/testing';
import {MisePretsComponent} from "./importation-prets.component";


describe('MisePretsComponent', () => {
  let component: MisePretsComponent;
  let fixture: ComponentFixture<MisePretsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MisePretsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MisePretsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
