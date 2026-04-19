import { Component, OnInit } from '@angular/core';
import { ModalController, ToastController, AlertController, LoadingController } from '@ionic/angular';
import { CredentialService } from '../../core/services/credential.service';
import { BiometricService } from '../../core/services/biometric.service';
import { AuthService } from '../../core/services/auth.service';
import { Credential } from '../../models/credential.model';
import { VaultFormComponent } from './vault-form/vault-form.component';
import { RefresherEventDetail } from '@ionic/core';

@Component({
  selector: 'app-vault',
  standalone: false,
  templateUrl: './vault.page.html',
  styleUrls: ['./vault.page.scss'],
})
export class VaultPage implements OnInit {
  credentials: Credential[] = [];
  filtered: Credential[] = [];
  revealedPasswords: Record<string, string> = {};
  loading = true;
  unlocked = false;
  categories = ['all', 'general', 'servidor', 'ssh', 'panel', 'database', 'api'];
  activeCategory = 'all';

  constructor(
    public auth: AuthService,
    private credSvc: CredentialService,
    private biometric: BiometricService,
    private modal: ModalController,
    private toast: ToastController,
    private alert: AlertController,
    private loadingCtrl: LoadingController,
  ) {}

  ngOnInit(): void { this.requestBiometric(); }

  async requestBiometric(): Promise<void> {
    const ok = await this.biometric.authenticate('Confirma tu identidad para acceder a la bóveda');
    if (ok) {
      this.unlocked = true;
      this.load();
    } else {
      const t = await this.toast.create({
        message: 'Acceso denegado a la bóveda',
        duration: 3000, color: 'danger',
      });
      t.present();
    }
  }

  load(): void {
    this.loading = true;
    this.credSvc.getAll().subscribe({
      next: c => { this.credentials = c; this.applyFilter(); this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  refresh(event: CustomEvent<RefresherEventDetail>): void {
    this.load();
    setTimeout(() => event.detail.complete(), 1000);
  }

  search(event: any): void {
    const term = (event.detail.value || '').toLowerCase();
    this.applyFilter(term);
  }

  applyFilter(term = ''): void {
    this.filtered = this.credentials.filter(c => {
      const matchCat = this.activeCategory === 'all' || c.category === this.activeCategory;
      const matchTerm = !term || c.name.toLowerCase().includes(term) ||
        (c.username || '').toLowerCase().includes(term) ||
        (c.url || '').toLowerCase().includes(term);
      return matchCat && matchTerm;
    });
  }

  selectCategory(cat: string): void {
    this.activeCategory = cat;
    this.applyFilter();
  }

  async revealPassword(cred: Credential): Promise<void> {
    if (this.revealedPasswords[cred.id]) {
      delete this.revealedPasswords[cred.id];
      return;
    }
    const ok = await this.biometric.authenticate('Confirma para ver la contraseña');
    if (!ok) return;
    this.credSvc.reveal(cred.id).subscribe({
      next: r => { this.revealedPasswords[cred.id] = r.password; },
    });
  }

  async copyToClipboard(text: string): Promise<void> {
    await navigator.clipboard.writeText(text);
    const t = await this.toast.create({ message: 'Copiado al portapapeles', duration: 1500, color: 'success' });
    t.present();
  }

  async openForm(cred?: Credential): Promise<void> {
    const m = await this.modal.create({
      component: VaultFormComponent,
      componentProps: { credential: cred },
      cssClass: 'vault-form-modal',
    });
    await m.present();
    const { data } = await m.onDidDismiss();
    if (data?.saved) this.load();
  }

  async confirmDelete(cred: Credential, event: Event): Promise<void> {
    event.stopPropagation();
    const ok = await this.biometric.authenticate('Confirma para eliminar la credencial');
    if (!ok) return;
    const a = await this.alert.create({
      header: 'Eliminar credencial',
      message: `¿Eliminar "${cred.name}" permanentemente?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', handler: () => this.deleteCred(cred) },
      ],
    });
    await a.present();
  }

  private async deleteCred(cred: Credential): Promise<void> {
    const loader = await this.loadingCtrl.create({ message: 'Eliminando...' });
    await loader.present();
    this.credSvc.delete(cred.id).subscribe({
      next: async () => {
        await loader.dismiss();
        this.load();
        const t = await this.toast.create({ message: 'Credencial eliminada', duration: 2000, color: 'success' });
        t.present();
      },
      error: async () => { await loader.dismiss(); },
    });
  }

  isPasswordRevealed(id: string): boolean { return !!this.revealedPasswords[id]; }
  getPassword(id: string): string { return this.revealedPasswords[id] || '••••••••'; }
}
