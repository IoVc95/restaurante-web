import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { TicketPedido } from './ticket-pedido';
import { PedidoService } from '../../services/pedido-service';

describe('TicketPedido', () => {
  let component: TicketPedido;
  let fixture: ComponentFixture<TicketPedido>;
  let pedidoService: PedidoService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TicketPedido],
      providers: [
        provideRouter([]),
        provideHttpClient()
      ]
    }).compileComponents();

    pedidoService = TestBed.inject(PedidoService);
    fixture = TestBed.createComponent(TicketPedido);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('debe crearse correctamente', () => {
    expect(component).toBeTruthy();
  });

  it('debe reflejar los platos del carrito y calcular subtotal, IVA 15% y total', async () => {
    pedidoService.mesaActual.set(3);
    pedidoService.agregar({
      id: 1,
      nombre: 'Encebollado',
      descripcion: 'Sopa tradicional',
      precio: 10,
      categoriaId: 1
    });

    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.ticket().mesa).toBe(3);
    expect(component.ticket().subtotal).toBe(10);
    expect(component.ticket().iva).toBe(1.5);
    expect(component.ticket().total).toBe(11.5);
  });
});
