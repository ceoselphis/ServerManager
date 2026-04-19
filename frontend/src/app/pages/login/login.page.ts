import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LoadingController, ToastController } from '@ionic/angular';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage {
  form: FormGroup;
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private loading: LoadingController,
    private toast: ToastController,
  ) {
    this.form = this.fb.group({
      email:    ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const loader = await this.loading.create({ message: 'Iniciando sesión...' });
    await loader.present();
    const { email, password } = this.form.value;
    this.auth.login(email, password).subscribe({
      next: async () => {
        await loader.dismiss();
        this.router.navigate(['/tabs/dashboard']);
      },
      error: async (err) => {
        await loader.dismiss();
        const t = await this.toast.create({
          message: err.error?.message || 'Credenciales incorrectas',
          duration: 3000, color: 'danger', position: 'top',
        });
        t.present();
      },
    });
  }

  togglePassword(): void { this.showPassword = !this.showPassword; }

  get emailCtrl() { return this.form.get('email')!; }
  get passCtrl()  { return this.form.get('password')!; }
}
