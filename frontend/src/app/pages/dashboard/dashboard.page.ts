import { Component, OnInit } from '@angular/core';
import { ServerService } from '../../core/services/server.service';
import { AuthService } from '../../core/services/auth.service';
import { DashboardSummary } from '../../models/user.model';
import { ProxmoxServer } from '../../models/proxmox-server.model';
import { RefresherEventDetail } from '@ionic/core';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
})
export class DashboardPage implements OnInit {
  summary: DashboardSummary | null = null;
  servers: ProxmoxServer[] = [];
  loading = true;

  constructor(
    public auth: AuthService,
    private serverSvc: ServerService,
  ) {}

  ngOnInit(): void { this.loadData(); }

  loadData(): void {
    this.loading = true;
    this.serverSvc.getSummary().subscribe({
      next: s => { this.summary = s; this.loading = false; },
      error: () => { this.loading = false; },
    });
    this.serverSvc.getAll().subscribe({
      next: s => { this.servers = s.slice(0, 5); },
    });
  }

  refresh(event: CustomEvent<RefresherEventDetail>): void {
    this.loadData();
    setTimeout(() => event.detail.complete(), 1000);
  }

  get costFormatted(): string {
    if (!this.summary) return '$0.00';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
      .format(this.summary.total_costo_mensual);
  }
}
