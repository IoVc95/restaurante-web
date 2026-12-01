import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { PlatoService } from './plato-service';
import { Plato } from '../models/plato';

describe('PlatoService', () => {
  let service: PlatoService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(PlatoService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('debe crearse correctamente', () => {
    expect(service).toBeTruthy();
    expect(service.url).toContain('/platos');
  });

  it('obtenerNombreCategoria debe retornar el nombre adecuado', () => {
    expect(service.obtenerNombreCategoria(1)).toBe('Sopas');
    expect(service.obtenerNombreCategoria(2)).toBe('Platos fuertes');
    expect(service.obtenerNombreCategoria(3)).toBe('Bebidas');
    expect(service.obtenerNombreCategoria(999)).toBe('Sin categoría');
  });

  it('cargar() debe realizar GET /platos y actualizar el signal platos', () => {
    const mockPlatos: Plato[] = [
      { id: 1, nombre: 'Sopa marinera', descripcion: 'Rica sopa', precio: 6.5, categoriaId: 1 }
    ];

    service.cargar();
    expect(service.cargando()).toBe(true);

    const req = httpTesting.expectOne(service.url);
    expect(req.request.method).toBe('GET');
    req.flush(mockPlatos);

    expect(service.cargando()).toBe(false);
    expect(service.platos().length).toBe(1);
    expect(service.platos()[0].nombre).toBe('Sopa marinera');
    expect(service.error()).toBe('');
  });

  it('obtener(id) debe realizar GET /platos/{id}', () => {
    const mockPlato: Plato = { id: 1, nombre: 'Seco', descripcion: 'De pollo', precio: 5.0, categoriaId: 2 };

    service.obtener(1).subscribe(res => {
      expect(res).toEqual(mockPlato);
    });

    const req = httpTesting.expectOne(`${service.url}/1`);
    expect(req.request.method).toBe('GET');
    req.flush(mockPlato);
  });

  it('crear(plato) debe realizar POST /platos y actualizar lista', () => {
    const nuevo = { nombre: 'Jugo', descripcion: 'Naranja', precio: 2.0, categoriaId: 3 };
    const creado: Plato = { id: 10, ...nuevo };

    service.crear(nuevo).subscribe(res => {
      expect(res.id).toBe(10);
    });

    const req = httpTesting.expectOne(service.url);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(nuevo);
    req.flush(creado);

    expect(service.platos().some(p => p.id === 10)).toBe(true);
  });

  it('actualizar(id, plato) debe realizar PUT /platos/{id}', () => {
    const data = { nombre: 'Jugo de Fresa', descripcion: 'Fresa natural', precio: 2.5, categoriaId: 3 };
    const actualizado: Plato = { id: 10, ...data };

    service.actualizar(10, data).subscribe(res => {
      expect(res.nombre).toBe('Jugo de Fresa');
    });

    const req = httpTesting.expectOne(`${service.url}/10`);
    expect(req.request.method).toBe('PUT');
    req.flush(actualizado);
  });

  it('eliminar(id) debe realizar DELETE /platos/{id}', () => {
    service.cargarDatosEjemplo();
    expect(service.platos().some(p => p.id === 1)).toBe(true);

    service.eliminar(1).subscribe();

    const req = httpTesting.expectOne(`${service.url}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(service.platos().some(p => p.id === 1)).toBe(false);
  });
});
