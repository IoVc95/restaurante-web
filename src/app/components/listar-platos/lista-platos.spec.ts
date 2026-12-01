import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { ListaPlatos } from './lista-platos';

describe('ListaPlatos', () => {
  let component: ListaPlatos;
  let fixture: ComponentFixture<ListaPlatos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListaPlatos],
      providers: [
        provideRouter([]),
        provideHttpClient()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ListaPlatos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('debe crearse correctamente', () => {
    expect(component).toBeTruthy();
  });
});

