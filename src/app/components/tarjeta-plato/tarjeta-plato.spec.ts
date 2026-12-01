import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TarjetaPlato } from './tarjeta-plato';

describe('TarjetaPlato', () => {
  let component: TarjetaPlato;
  let fixture: ComponentFixture<TarjetaPlato>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TarjetaPlato],
      providers: [
        provideRouter([])
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TarjetaPlato);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('plato', {
      id: 1,
      nombre: 'Encebollado',
      descripcion: 'Sopa de pescado',
      precio: 5.0,
      categoriaId: 1
    });
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
