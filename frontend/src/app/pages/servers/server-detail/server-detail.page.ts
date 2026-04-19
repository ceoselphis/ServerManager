import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LoadingController, AlertController, ToastController } from '@ionic/angular';
import { ServerService } from '../../../core/services/server.service';
import { VmService } from '../../../core/services/vm.service';
import { AuthService } from '../../../core/services/auth.service';
import { ProxmoxServer } from '../../../models/proxmox-server.model';
import { VirtualMachine } from '../../../models/virtual-machine.model';


@Component({
  selector: 'app-server-detail',
  standalone: false,
  templateUrl: './server-detail.page.html',
  styleUrls: ['./server-detail.page.scss'],
})
export class ServerDetailPage implements OnInit {
  server: ProxmoxServer | null = null;
  vms: VirtualMachine[] = [];
  loading = true;

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    public auth: AuthService,
    private serverSvc: ServerService,
    private vmSvc: VmService,
    private loadingCtrl: LoadingController,
    private alert: AlertController,
    private toast: ToastController,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.load(id);
  }

  load(id: string): void {
    this.loading = true;
    this.serverSvc.getById(id).subscribe({
      next: s => {
        this.server = s;
        this.vms = s.vms as unknown as VirtualMachine[] ?? [];
        this.loading = false;
      },
      error: () => { this.loading = false; },
    });
  }

  openEdit(): void {
    this.router.navigate(['/tabs/servers', this.server!.id, 'edit']);
  }

  async confirmDeleteVM(vm: VirtualMachine, event: Event): Promise<void> {
    event.stopPropagation();
    const a = await this.alert.create({
      header: 'Confirmar eliminación',
      message: `¿Estás seguro de que deseas eliminar la VM "${vm.nombre}"? Esta acción no se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => this.deleteVM(vm)
        },
      ],
    });
    await a.present();
  }

  private async deleteVM(vm: VirtualMachine): Promise<void> {
    const loader = await this.loadingCtrl.create({ message: 'Eliminando...' });
    await loader.present();

    this.vmSvc.delete(vm.id).subscribe({
      next: async () => {
        await loader.dismiss();
        const t = await this.toast.create({
          message: 'VM eliminada con éxito',
          duration: 2000,
          color: 'success'
        });
        t.present();
        this.vms = this.vms.filter(v => v.id !== vm.id);
      },
      error: async () => {
        await loader.dismiss();
        const t = await this.toast.create({
          message: 'Error al eliminar la VM',
          duration: 2000,
          color: 'danger'
        });
        t.present();
      }
    });
  }


  get costoTotal(): number {
    return (this.server?.costo ?? 0) + (this.server?.costo_ip ?? 0) * (this.server?.cantidad_ips ?? 0);
  }
}
