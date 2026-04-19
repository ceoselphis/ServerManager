import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController, LoadingController } from '@ionic/angular';
import { VmService } from '../../core/services/vm.service';
import { AuthService } from '../../core/services/auth.service';
import { VirtualMachine } from '../../models/virtual-machine.model';
import { RefresherEventDetail } from '@ionic/core';

@Component({
  selector: 'app-vms',
  standalone: false,
  templateUrl: './vms.page.html',
  styleUrls: ['./vms.page.scss'],
})
export class VmsPage implements OnInit {
  vms: VirtualMachine[] = [];
  filtered: VirtualMachine[] = [];
  loading = true;

  constructor(
    public auth: AuthService,
    private vmSvc: VmService,
    private alert: AlertController,
    private toast: ToastController,
    private loadingCtrl: LoadingController,
  ) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.vmSvc.getAll().subscribe({
      next: vms => { this.vms = vms; this.filtered = vms; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  refresh(event: CustomEvent<RefresherEventDetail>): void {
    this.load();
    setTimeout(() => event.detail.complete(), 1000);
  }

  search(event: any): void {
    const term = (event.detail.value || '').toLowerCase();
    this.filtered = this.vms.filter(v =>
      v.nombre.toLowerCase().includes(term) ||
      (v.ip || '').includes(term) ||
      (v.cuenta || '').toLowerCase().includes(term) ||
      (v.server_nombre || '').toLowerCase().includes(term)
    );
  }

  async confirmDelete(vm: VirtualMachine, event: Event): Promise<void> {
    event.stopPropagation();
    const a = await this.alert.create({
      header: 'Desactivar VM',
      message: `¿Desactivar "${vm.nombre}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Desactivar', role: 'destructive', handler: () => this.deleteVm(vm) },
      ],
    });
    await a.present();
  }

  private async deleteVm(vm: VirtualMachine): Promise<void> {
    const loader = await this.loadingCtrl.create({ message: 'Desactivando...' });
    await loader.present();
    this.vmSvc.delete(vm.id).subscribe({
      next: async () => {
        await loader.dismiss();
        this.load();
        const t = await this.toast.create({ message: 'VM desactivada', duration: 2000, color: 'success' });
        t.present();
      },
      error: async () => { await loader.dismiss(); },
    });
  }

  get totalCuentas(): number { return this.vms.reduce((s, v) => s + (v.cuentas_activas || 0), 0); }
}
