import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ToastController } from '@ionic/angular';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(private toast: ToastController) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((err: HttpErrorResponse) => {
        const msg = err.error?.message || this.getDefaultMessage(err.status);
        if (err.status !== 401) {
          this.showToast(msg);
        }
        return throwError(() => err);
      })
    );
  }

  private getDefaultMessage(status: number): string {
    const msgs: Record<number, string> = {
      0: 'Sin conexión con el servidor',
      400: 'Datos inválidos',
      403: 'Acceso denegado',
      404: 'Recurso no encontrado',
      500: 'Error interno del servidor',
    };
    return msgs[status] || `Error ${status}`;
  }

  private async showToast(message: string): Promise<void> {
    const t = await this.toast.create({
      message, duration: 3500, position: 'top',
      color: 'danger', icon: 'alert-circle-outline',
    });
    await t.present();
  }
}
