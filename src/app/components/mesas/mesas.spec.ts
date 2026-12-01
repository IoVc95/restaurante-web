import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { Mesas } from './mesas';
import { MesaService } from '../../services/mesa-service';

describe('Mesas', () => {
  let component: Mesas;
  let fixture: ComponentFixture<Mesas>;
  let mesaService: MesaService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Mesas],
      providers: [
        provideRouter([]),
        provideHttpClient()
      ]
    }).compileComponents();

    mesaService = TestBed.inject(MesaService);
    fixture = TestBed.createComponent(Mesas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('debe crearse correctamente', () => {
    expect(component).toBeTruthy();
  });

  it('debe generar la URL de frontend con el query param de la mesa', () => {
    const url = component.obtenerUrlFrontend(3);
    expect(url).toContain('/carta?mesa=3');
  });

  it('debe abrir y cerrar el modal para agregar nueva mesa', () => {
    expect(component.mostrarModalCrear()).toBe(false);

    component.abrirCrearMesa();
    expect(component.mostrarModalCrear()).toBe(true);
    expect(component.nuevaCapacidad()).toBe(4);

    component.cerrarCrearMesa();
    expect(component.mostrarModalCrear()).toBe(false);
  });

  it('debe validar números inválidos al guardar mesa', () => {
    component.abrirCrearMesa();
    component.nuevoNumero.set(0);
    component.guardarMesa();

    expect(component.errorModal()).toBe('El número de mesa debe ser mayor a 0');

    component.nuevoNumero.set(5);
    component.nuevaCapacidad.set(0);
    component.guardarMesa();

    expect(component.errorModal()).toBe('La capacidad debe ser mayor a 0');
  });

  it('debe limpiar errores QR al recargar y permitir eliminar mesa', () => {
    component.marcarQrError(1);
    expect(component.tieneErrorQr(1)).toBe(true);

    vi.spyOn(mesaService, 'cargar').mockImplementation(() => {});
    component.recargar();
    expect(component.tieneErrorQr(1)).toBe(false);
    expect(mesaService.cargar).toHaveBeenCalled();

    const mesa = { id: 9, numero: 9, capacidad: 4 };
    vi.spyOn(mesaService, 'eliminar').mockReturnValue(of(undefined as unknown as void));
    component.solicitarEliminar(mesa);
    expect(component.mesaAEliminar()).toEqual(mesa);

    component.ejecutarEliminar();
    expect(mesaService.eliminar).toHaveBeenCalledWith(9);
    expect(component.mesaAEliminar()).toBeNull();
  });
});
