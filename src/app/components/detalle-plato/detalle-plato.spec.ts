import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { DetallePlato } from './detalle-plato';
import { PedidoService } from '../../services/pedido-service';
import { PlatoService } from '../../services/plato-service';

describe('DetallePlato', () => {
  let component: DetallePlato;
  let fixture: ComponentFixture<DetallePlato>;
  let pedidoService: PedidoService;
  let platoService: PlatoService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetallePlato],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: (key: string) => key === 'id' ? '1' : null
              }
            },
            paramMap: of({
              get: (key: string) => key === 'id' ? '1' : null
            }),
            params: of({ id: '1' })
          }
        }
      ]
    }).compileComponents();

    platoService = TestBed.inject(PlatoService);
    pedidoService = TestBed.inject(PedidoService);
    platoService.platos.set([
      { id: 1, nombre: 'Encebollado', descripcion: 'Sopa tradicional', precio: 5.5, categoriaId: 1 }
    ]);

    fixture = TestBed.createComponent(DetallePlato);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('debe crearse correctamente y cargar el plato local', () => {
    expect(component).toBeTruthy();
    expect(component.plato()?.nombre).toBe('Encebollado');
  });

  it('debe agregar y quitar unidades del pedido desde detalle', () => {
    component.agregarAlPedido();
    expect(pedidoService.cantidad()).toBe(1);

    component.quitarDelPedido();
    expect(pedidoService.cantidad()).toBe(0);
  });
});
