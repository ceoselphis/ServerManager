import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LoadingController, ToastController } from '@ionic/angular';
import { VmService } from '../../../core/services/vm.service';

@Component({
  selector: 'app-vm-form',
  standalone: false,
  templateUrl: './vm-form.page.html',
  styleUrls: ['./vm-form.page.scss'],
})
export class VmFormPage implements OnInit {
  form: FormGroup;
  isEdit = false;
  serverId: string | null = null;
  vmId: string | null = null;
  title = 'Nueva VM';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private vmSvc: VmService,
    private loading: LoadingController,
    private toast: ToastController,
  ) {
    this.form = this.fb.group({
      nombre:             ['', [Validators.required]],
      ip:                 ['', [Validators.pattern(/^(\d{1,3}\.){3}\d{1,3}$/)]],
      vm_id:              [null],
      disco:              [''],
      ram:                [''],
      nucleos:            [''],
      cuentas_activas:    [0, [Validators.min(0)]],
      dominios_apuntados: [0, [Validators.min(0)]],
      cuenta:             [''],
      notas:              [''],
      is_active:          [true],
    });
  }

  ngOnInit(): void {
    this.serverId = this.route.snapshot.paramMap.get('id');
    this.vmId = this.route.snapshot.paramMap.get('vmId');

    if (this.vmId) {
      this.isEdit = true;
      this.title = 'Editar VM';
      this.vmSvc.getById(this.vmId).subscribe(vm => {
        this.form.patchValue(vm);
      });
    }
  }

  async save(): Promise<void> {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    if (!this.serverId && !this.isEdit) { return; }

    const loader = await this.loading.create({ message: this.isEdit ? 'Actualizando...' : 'Creando...' });
    await loader.present();

    const val = this.form.value;
    const obs = this.isEdit
      ? this.vmSvc.update(this.vmId!, val)
      : this.vmSvc.create(this.serverId!, val);

    obs.subscribe({
      next: async () => {
        await loader.dismiss();
        const t = await this.toast.create({
          message: this.isEdit ? 'VM actualizada' : 'VM creada',
          duration: 2500, color: 'success',
        });
        t.present();
        this.router.navigate(['/tabs/servers', this.serverId]);
      },
      error: async () => { await loader.dismiss(); },
    });
  }

  cancel(): void { history.back(); }
}
