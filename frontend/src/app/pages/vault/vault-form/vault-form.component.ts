import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalController, ToastController, LoadingController } from '@ionic/angular';
import { CredentialService } from '../../../core/services/credential.service';
import { ServerService } from '../../../core/services/server.service';
import { Credential } from '../../../models/credential.model';
import { ProxmoxServer } from '../../../models/proxmox-server.model';

@Component({
  selector: 'app-vault-form',
  standalone: false,
  templateUrl: './vault-form.component.html',
  styleUrls: ['./vault-form.component.scss'],
})
export class VaultFormComponent implements OnInit {
  @Input() credential?: Credential;
  form: FormGroup;
  servers: ProxmoxServer[] = [];
  showPassword = false;
  isEdit = false;
  categories = ['general', 'servidor', 'ssh', 'panel', 'database', 'api'];

  constructor(
    private fb: FormBuilder,
    private modal: ModalController,
    private credSvc: CredentialService,
    private serverSvc: ServerService,
    private toast: ToastController,
    private loading: LoadingController,
  ) {
    this.form = this.fb.group({
      name:           ['', Validators.required],
      username:       [''],
      password_plain: ['', Validators.required],
      url:            [''],
      category:       ['general'],
      server_id:      [null],
      notas:          [''],
    });
  }

  ngOnInit(): void {
    this.serverSvc.getAll().subscribe(s => this.servers = s);
    if (this.credential) {
      this.isEdit = true;
      this.form.patchValue({ ...this.credential });
      this.form.get('password_plain')!.clearValidators();
      this.form.get('password_plain')!.setValue('');
    }
  }

  async save(): Promise<void> {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const loader = await this.loading.create({ message: this.isEdit ? 'Actualizando...' : 'Guardando...' });
    await loader.present();
    const val = this.form.value;
    if (this.isEdit && !val.password_plain) delete val.password_plain;
    const obs = this.isEdit
      ? this.credSvc.update(this.credential!.id, val)
      : this.credSvc.create(val);
    obs.subscribe({
      next: async () => {
        await loader.dismiss();
        const t = await this.toast.create({ message: 'Credencial guardada', duration: 2000, color: 'success' });
        t.present();
        this.modal.dismiss({ saved: true });
      },
      error: async () => { await loader.dismiss(); },
    });
  }

  dismiss(): void { this.modal.dismiss(); }
  togglePassword(): void { this.showPassword = !this.showPassword; }
}
