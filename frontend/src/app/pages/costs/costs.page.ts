import { Component, OnInit } from '@angular/core';
import { ServerService } from '../../core/services/server.service';
import { ProxmoxServer } from '../../models/proxmox-server.model';
import { RefresherEventDetail } from '@ionic/core';

@Component({
  selector: 'app-costs',
  standalone: false,
  templateUrl: './costs.page.html',
  styleUrls: ['./costs.page.scss'],
})
export class CostsPage implements OnInit {
  servers: ProxmoxServer[] = [];
  loading = true;

  constructor(private serverSvc: ServerService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.serverSvc.getAll().subscribe({
      next: s => { this.servers = s; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  refresh(event: CustomEvent<RefresherEventDetail>): void {
    this.load();
    setTimeout(() => event.detail.complete(), 1000);
  }

  get totalBase(): number     { return this.servers.reduce((s, x) => s + (x.costo || 0), 0); }
  get totalIPs(): number      { return this.servers.reduce((s, x) => s + (x.costo_ip || 0) * (x.cantidad_ips || 0), 0); }
  get totalMensual(): number  { return this.totalBase + this.totalIPs; }

  get serversOrdered(): ProxmoxServer[] {
    return [...this.servers].sort((a, b) => (b.costo || 0) - (a.costo || 0));
  }

  costPercent(server: ProxmoxServer): number {
    if (this.totalMensual === 0) return 0;
    return (server.costoTotal / this.totalMensual) * 100;
  }

  fmt(n: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
  }
}
