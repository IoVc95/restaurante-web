import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { NuevoPlato } from './nuevo-plato';

describe('NuevoPlato', () => {
  let component: NuevoPlato;
  let fixture: ComponentFixture<NuevoPlato>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NuevoPlato],
      providers: [
        provideRouter([]),
        provideHttpClient()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(NuevoPlato);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('debe crearse correctamente', () => {
    expect(component).toBeTruthy();
  });
});

