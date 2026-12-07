import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Foto } from '../../models/foto';
import { AuthService } from '../../services/auth-service';
import { FotosService } from '../../services/fotos-service';

@Component({
  selector: 'app-galeria',
  imports: [FormsModule],
  templateUrl: './galeria.html',
})
export class Galeria implements OnInit {
  private fotosService = inject(FotosService);
  protected auth = inject(AuthService);

  protected fotos = signal<Foto[]>([]);
  protected total = signal(0);
  protected page = signal(1);
  protected readonly limit = 8;
  protected totalPaginas = computed(() => Math.max(1, Math.ceil(this.total() / this.limit)));

  protected cargando = signal(true);
  protected busqueda = signal('');

  ngOnInit() {
    this.cargar();
  }

  buscar() {
    this.page.set(1);
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.fotosService
      .listar({ busqueda: this.busqueda(), page: this.page(), limit: this.limit })
      .subscribe((pagina) => {
        this.fotos.set(pagina.data ?? pagina.datos ?? []);
        this.total.set(pagina.total ?? pagina.meta?.total ?? 0);
        this.cargando.set(false);
      });
  }

  cambiarPagina(delta: number) {
    const siguiente = this.page() + delta;
    if (siguiente < 1 || siguiente > this.totalPaginas()) return;
    this.page.set(siguiente);
    this.cargar();
  }

  cambiarCalificacion(foto: Foto, valor: string) {
    const nueva = Number(valor);
    if (Number.isNaN(nueva) || nueva < 0 || nueva > 5) return;

    this.fotosService.actualizarCalificacion(foto.id, nueva).subscribe({
      next: (actualizada) => {
        this.fotos.update((lista) =>
          lista.map((f) => (f.id === foto.id ? { ...f, calificacion: actualizada.calificacion } : f)),
        );
      },
      error: (e) => alert(e.status === 403 ? 'Sin permiso para editar esta foto' : 'Error al actualizar calificación'),
    });
  }

  eliminar(foto: Foto) {
    this.fotosService.eliminar(foto.id).subscribe({
      next: () => this.cargar(),
      error: (e) => alert(e.status === 403 ? 'Solo un admin puede eliminar' : 'Error al eliminar'),
    });
  }
}