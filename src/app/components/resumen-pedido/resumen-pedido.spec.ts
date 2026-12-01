import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ResumenPedido } from './resumen-pedido';
import { PedidoService } from '../../services/pedido-service';

describe('ResumenPedido', () => {
  let component: ResumenPedido;
  let fixture: ComponentFixture<ResumenPedido>;
  let pedidoService: PedidoService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResumenPedido],
      providers: [
        provideHttpClient(),
        provideRouter([])
      ]
    }).compileComponents();

    pedidoService = TestBed.inject(PedidoService);
    fixture = TestBed.createComponent(ResumenPedido);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('debe crearse correctamente', () => {
    expect(component).toBeTruthy();
  });

  it('debe abrir y cerrar modal de confirmación', () => {
    expect(component.mostrarModal()).toBe(false);
    component.abrirModal();
    expect(component.mostrarModal()).toBe(true);
    component.cerrarModal();
    expect(component.mostrarModal()).toBe(false);
  });
});
