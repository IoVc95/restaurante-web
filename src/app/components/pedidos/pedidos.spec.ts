import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { Pedidos } from './pedidos';
import { PedidoService } from '../../services/pedido-service';
import { Pedido } from '../../models/pedido';

describe('Pedidos', () => {
  let component: Pedidos;
  let fixture: ComponentFixture<Pedidos>;
  let pedidoService: PedidoService;

  const pedidosPrueba: Pedido[] = [
    {
      id: 1,
      mesa: 2,
      fecha: new Date().toISOString(),
      estado: 'Recibido',
      subtotal: 10,
      iva: 1.5,
      total: 11.5,
      lineas: [
        { platoId: 1, nombre: 'Ceviche', cantidad: 1, precio: 10 }
      ]
    },
    {
      id: 2,
      mesa: 3,
      fecha: new Date().toISOString(),
      estado: 'En preparación',
      subtotal: 15,
      iva: 2.25,
      total: 17.25,
      lineas: [
        { platoId: 2, nombre: 'Lomo Saltado', cantidad: 1, precio: 15 }
      ]
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Pedidos],
      providers: [
        provideRouter([]),
        provideHttpClient()
      ]
    }).compileComponents();

    pedidoService = TestBed.inject(PedidoService);
    vi.spyOn(pedidoService, 'listarPedidos').mockReturnValue(of(pedidosPrueba));

    fixture = TestBed.createComponent(Pedidos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('debe crearse correctamente y cargar pedidos', () => {
    expect(component).toBeTruthy();
    expect(component.pedidos().length).toBe(2);
    expect(component.cargando()).toBe(false);
  });

  it('debe contar pedidos por estado correctamente', () => {
    expect(component.contarPorEstado('Recibido')).toBe(1);
    expect(component.contarPorEstado('En preparación')).toBe(1);
    expect(component.contarPorEstado('Listo')).toBe(0);
  });

  it('debe asignar clases CSS según el estado del pedido', () => {
    expect(component.claseEstado('Recibido')).toContain('estado-recibido');
    expect(component.claseEstado('En preparación')).toContain('estado-preparacion');
    expect(component.claseEstado('Listo')).toContain('estado-listo');
    expect(component.claseEstado('Entregado')).toContain('estado-entregado');
  });

  it('debe avanzar el estado de Recibido a En preparación', () => {
    vi.spyOn(pedidoService, 'actualizarEstado').mockReturnValue(of(undefined as unknown as void));
    const pedido = component.pedidos()[0];

    component.avanzarEstado(pedido);

    expect(pedidoService.actualizarEstado).toHaveBeenCalledWith(1, 'En preparación');
    expect(component.pedidos()[0].estado).toBe('En preparación');
  });
});
