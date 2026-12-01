import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { PedidoService } from './pedido-service';
import { Plato } from '../models/plato';

describe('PedidoService', () => {
  let service: PedidoService;

  const platoEjemplo: Plato = {
    id: 1,
    nombre: 'Ceviche',
    descripcion: 'Ceviche de camarón',
    precio: 10,
    categoriaId: 1
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()]
    });
    service = TestBed.inject(PedidoService);
  });

  it('debe crearse correctamente', () => {
    expect(service).toBeTruthy();
    expect(service.cantidad()).toBe(0);
  });

  it('debe agregar, quitar, respetar límite de 10 y calcular IVA 15% y ticket', () => {
    service.mesaActual.set(2);
    service.agregar(platoEjemplo);
    expect(service.cantidad()).toBe(1);
    expect(service.total()).toBe(10);
    expect(service.iva()).toBe(1.5);
    expect(service.totalConIva()).toBe(11.5);
    expect(service.ticket().mesa).toBe(2);

    for (let i = 0; i < 15; i++) {
      service.agregar(platoEjemplo);
    }
    expect(service.cantidadDe(platoEjemplo)).toBe(10);

    service.quitar(platoEjemplo);
    expect(service.cantidadDe(platoEjemplo)).toBe(9);

    service.vaciar();
    expect(service.cantidad()).toBe(0);
  });
});
