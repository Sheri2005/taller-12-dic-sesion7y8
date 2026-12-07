import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-registro',
  imports: [FormsModule, RouterLink],
  templateUrl: './registro.html',
})
export class Registro {
  private auth = inject(AuthService);
  private router = inject(Router);

  protected nombre = signal('');
  protected email = signal('');
  protected password = signal('');
  protected errores = signal<string[]>([]);

  registrar() {
    this.errores.set([]);
    this.auth.registro(this.nombre(), this.email(), this.password()).subscribe({
      next: () => this.router.navigate(['/']),
      error: (e) => {
        const msg = e.error?.message;
        this.errores.set(msg ? [msg].flat() : ['No se pudo completar el registro']);
      },
    });
  }
}