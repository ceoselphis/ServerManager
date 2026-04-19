import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { ServersListPage } from './servers-list/servers-list.page';
import { ServerDetailPage } from './server-detail/server-detail.page';
import { ServerFormPage } from './server-form/server-form.page';
import { VmFormPage } from '../vms/vm-form/vm-form.page';
import { AuthGuard } from '../../core/guards/auth.guard';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    RouterModule.forChild([
      { path: '',           component: ServersListPage },
      { path: 'new',        component: ServerFormPage, canActivate: [AuthGuard] },
      { path: ':id',        component: ServerDetailPage },
      { path: ':id/edit',   component: ServerFormPage, canActivate: [AuthGuard] },
      { path: ':id/vms/new', component: VmFormPage,    canActivate: [AuthGuard] },
      { path: ':id/vms/:vmId/edit', component: VmFormPage, canActivate: [AuthGuard] },
    ]),
  ],
  declarations: [ServersListPage, ServerDetailPage, ServerFormPage, VmFormPage],
})

export class ServersModule {}
