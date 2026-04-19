import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { VaultPage } from './vault.page';
import { VaultFormComponent } from './vault-form/vault-form.component';

@NgModule({
  imports: [
    CommonModule, ReactiveFormsModule, IonicModule,
    RouterModule.forChild([{ path: '', component: VaultPage }]),
  ],
  declarations: [VaultPage, VaultFormComponent],
})
export class VaultModule {}
