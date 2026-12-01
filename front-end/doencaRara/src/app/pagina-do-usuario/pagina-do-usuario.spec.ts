import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaginaDoUsuario } from './pagina-do-usuario';

describe('PaginaDoUsuario', () => {
  let component: PaginaDoUsuario;
  let fixture: ComponentFixture<PaginaDoUsuario>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaDoUsuario],
    }).compileComponents();

    fixture = TestBed.createComponent(PaginaDoUsuario);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
