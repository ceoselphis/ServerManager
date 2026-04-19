import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LoadingController, ToastController } from '@ionic/angular';
import { ServerService } from '../../../core/services/server.service';

@Component({
  selector: 'app-server-form',
  standalone: false,
  templateUrl: './server-form.page.html',
  styleUrls: ['./server-form.page.scss'],
})
export class ServerFormPage implements OnInit {
  form: FormGroup;
  isEdit = false;
  serverId: string | null = null;
  title = 'Nuevo servidor';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private serverSvc: ServerService,
    private loading: LoadingController,
    private toast: ToastController,
  ) {
    this.form = this.fb.group({
      prefijo_nas:    [''],
      nombre:         ['', [Validators.required]],
      ip:             ['', [Validators.required, Validators.pattern(/^(\d{1,3}\.){3}\d{1,3}$/)]],
      ubicacion:      [''],
      proveedor:      [''],
      costo:          [0, [Validators.min(0)]],
      costo_ip:       [0, [Validators.min(0)]],
      cantidad_ips:   [0, [Validators.min(0)]],
      fecha_contrato: [null],
      notas:          [''],
    });
  }

  ngOnInit(): void {
    this.serverId = this.route.snapshot.paramMap.get('id');
    if (this.serverId && this.serverId !== 'new') {
      this.isEdit = true;
      this.title = 'Editar servidor';
      this.serverSvc.getById(this.serverId).subscribe(s => {
        this.form.patchValue({
          ...s,
          fecha_contrato: s.fecha_contrato ? new Date(s.fecha_contrato).toISOString() : null,
        });
      });
    }
  }

  async save(): Promise<void> {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const loader = await this.loading.create({ message: this.isEdit ? 'Actualizando...' : 'Creando...' });
    await loader.present();
    const val = this.form.value;
    const obs = this.isEdit
      ? this.serverSvc.update(this.serverId!, val)
      : this.serverSvc.create(val);
    obs.subscribe({
      next: async () => {
        await loader.dismiss();
        const t = await this.toast.create({
          message: this.isEdit ? 'Servidor actualizado' : 'Servidor creado',
          duration: 2500, color: 'success',
        });
        t.present();
        this.router.navigate(['/tabs/servers']);
      },
      error: async () => { await loader.dismiss(); },
    });
  }

  cancel(): void { history.back(); }
}
