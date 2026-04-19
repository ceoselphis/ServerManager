import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { TabsPage } from './tabs.page';
import { AuthGuard } from '../../core/guards/auth.guard';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    RouterModule.forChild([
      {
        path: '',
        component: TabsPage,
        canActivate: [AuthGuard],
        children: [
          { path: 'dashboard', loadChildren: () => import('../dashboard/dashboard.module').then(m => m.DashboardModule) },
          { path: 'servers',   loadChildren: () => import('../servers/servers.module').then(m => m.ServersModule) },
          { path: 'vms',       loadChildren: () => import('../vms/vms.module').then(m => m.VmsModule) },
          { path: 'costs',     loadChildren: () => import('../costs/costs.module').then(m => m.CostsModule) },
          { path: 'vault',     loadChildren: () => import('../vault/vault.module').then(m => m.VaultModule) },
          { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
        ],
      },
    ]),
  ],
  declarations: [TabsPage],
})
export class TabsModule {}
