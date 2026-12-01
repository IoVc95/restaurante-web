import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Buscador } from './buscador';

describe('Buscador', () => {
  let component: Buscador;
  let fixture: ComponentFixture<Buscador>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Buscador],
    }).compileComponents();

    fixture = TestBed.createComponent(Buscador);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('debe crearse correctamente', () => {
    expect(component).toBeTruthy();
    expect(component.texto()).toBe('');
  });

  it('limpiar() debe vaciar el texto', () => {
    component.texto.set('Ceviche');
    expect(component.texto()).toBe('Ceviche');

    component.limpiar();
    expect(component.texto()).toBe('');
  });

  it('debe mostrar el botón de limpiar cuando hay texto escrito', async () => {
    component.texto.set('Encebollado');
    fixture.detectChanges();
    await fixture.whenStable();

    const boton = fixture.nativeElement.querySelector('button');
    expect(boton).toBeTruthy();
    expect(boton.textContent).toContain('Limpiar');

    boton.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.texto()).toBe('');
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });
});
