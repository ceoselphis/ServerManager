import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController, LoadingController } from '@ionic/angular';
import { ServerService } from '../../../core/services/server.service';
import { AuthService } from '../../../core/services/auth.service';
import { ProxmoxServer } from '../../../models/proxmox-server.model';
import { RefresherEventDetail } from '@ionic/core';

@Component({
  selector: 'app-servers-list',
  standalone: false,
  templateUrl: './servers-list.page.html',
  styleUrls: ['./servers-list.page.scss'],
})
export class ServersListPage implements OnInit {
  servers: ProxmoxServer[] = [];
  filtered: ProxmoxServer[] = [];
  searchTerm = '';
  loading = true;

  constructor(
    public auth: AuthService,
    private serverSvc: ServerService,
    private router: Router,
    private alert: AlertController,
    private toast: ToastController,
    private loadingCtrl: LoadingController,
  ) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.serverSvc.getAll().subscribe({
      next: s => { this.servers = s; this.filtered = s; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  refresh(event: CustomEvent<RefresherEventDetail>): void {
    this.load();
    setTimeout(() => event.detail.complete(), 1000);
  }

  search(event: any): void {
    const term = event.detail.value?.toLowerCase() || '';
    this.searchTerm = term;
    this.filtered = this.servers.filter(s =>
      s.nombre.toLowerCase().includes(term) ||
      s.ip.includes(term) ||
      (s.ubicacion || '').toLowerCase().includes(term) ||
      (s.proveedor || '').toLowerCase().includes(term)
    );
  }

  openDetail(server: ProxmoxServer): void {
    this.router.navigate(['/tabs/servers', server.id]);
  }

  openCreate(): void {
    this.router.navigate(['/tabs/servers/new']);
  }

  async confirmDelete(server: ProxmoxServer, event: Event): Promise<void> {
    event.stopPropagation();
    const a = await this.alert.create({
      header: 'Eliminar servidor',
      message: `¿Desactivar "${server.nombre}"? Las VMs asociadas permanecerán en la DB.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Desactivar', role: 'destructive',
          handler: () => this.deleteServer(server),
        },
      ],
    });
    await a.present();
  }

  private async deleteServer(server: ProxmoxServer): Promise<void> {
    const loader = await this.loadingCtrl.create({ message: 'Desactivando...' });
    await loader.present();
    this.serverSvc.delete(server.id).subscribe({
      next: async () => {
        await loader.dismiss();
        this.load();
        const t = await this.toast.create({ message: 'Servidor desactivado', duration: 2000, color: 'success' });
        t.present();
      },
      error: async () => { await loader.dismiss(); },
    });
  }

  get totalCost(): number {
    return this.servers.reduce((sum, s) => sum + (s.costo || 0), 0);
  }
}
