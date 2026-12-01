import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { Carta } from './carta';
import { PlatoService } from '../../services/plato-service';
import { PedidoService } from '../../services/pedido-service';

describe('Carta', () => {
  let component: Carta;
  let fixture: ComponentFixture<Carta>;
  let platoService: PlatoService;
  let pedidoService: PedidoService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Carta],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        {
          provide: ActivatedRoute,
          useValue: {
            queryParamMap: of({
              get: (param: string) => param === 'mesa' ? '4' : null
            })
          }
        }
      ]
    }).compileComponents();

    platoService = TestBed.inject(PlatoService);
    pedidoService = TestBed.inject(PedidoService);
    fixture = TestBed.createComponent(Carta);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('debe crearse correctamente', () => {
    expect(component).toBeTruthy();
    expect(component.busqueda()).toBe('');
  });

  it('debe capturar el número de mesa desde los query params (?mesa=4)', () => {
    expect(pedidoService.mesaActual()).toBe(4);
  });

  it('platosVisibles debe filtrar por categoría y término de búsqueda', () => {
    platoService.platos.set([
      { id: 1, nombre: 'Sopa de Pollo', descripcion: 'Deliciosa sopa', precio: 4.5, categoriaId: 1 },
      { id: 2, nombre: 'Sopa de Pescado', descripcion: 'Caldo fresco', precio: 5.5, categoriaId: 1 },
      { id: 3, nombre: 'Churrasco', descripcion: 'Carne asada', precio: 8.0, categoriaId: 2 }
    ]);

    component.categoriaActual.set(1);
    expect(component.platosVisibles().length).toBe(2);

    component.busqueda.set('pescado');
    expect(component.platosVisibles().length).toBe(1);
    expect(component.platosVisibles()[0].nombre).toBe('Sopa de Pescado');

    component.busqueda.set('churrasco');
    expect(component.platosVisibles().length).toBe(0);

    component.busqueda.set('');
    expect(component.platosVisibles().length).toBe(2);
  });

  it('debe permitir agregar y quitar platos al carrito desde la tarjeta en Carta', async () => {
    platoService.platos.set([
      { id: 10, nombre: 'Sopa Marinera', descripcion: 'Sopa de mariscos', precio: 7.0, categoriaId: 1 }
    ]);
    component.categoriaActual.set(1);
    fixture.detectChanges();
    await fixture.whenStable();

    const botones = fixture.nativeElement.querySelectorAll('app-tarjeta-plato .acciones button');
    expect(botones.length).toBe(2);

    const btnQuitar = botones[0] as HTMLButtonElement;
    const btnAgregar = botones[1] as HTMLButtonElement;

    expect(btnQuitar.disabled).toBe(true);
    btnAgregar.click();
    fixture.detectChanges();

    expect(pedidoService.cantidad()).toBe(1);
    expect(btnQuitar.disabled).toBe(false);

    btnQuitar.click();
    fixture.detectChanges();
    expect(pedidoService.cantidad()).toBe(0);
  });
});
