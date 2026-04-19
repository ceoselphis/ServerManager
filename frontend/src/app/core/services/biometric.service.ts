import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';

@Injectable({ providedIn: 'root' })
export class BiometricService {
  private isNative = Capacitor.isNativePlatform();

  async isAvailable(): Promise<boolean> {
    if (!this.isNative) return false;
    try {
      const { BiometricAuth } = await import('@aparajita/capacitor-biometric-auth');
      const result = await BiometricAuth.checkBiometry();
      return result.isAvailable;
    } catch {
      return false;
    }
  }

  async authenticate(reason = 'Confirma tu identidad para acceder a la bóveda'): Promise<boolean> {
    if (!this.isNative) {
      // En web: solicitamos PIN/contraseña vía fallback
      return this.webFallback();
    }
    try {
      const { BiometricAuth } = await import('@aparajita/capacitor-biometric-auth');
      await BiometricAuth.authenticate({ reason, cancelTitle: 'Cancelar' });
      return true;
    } catch {
      return false;
    }
  }

  private webFallback(): Promise<boolean> {
    // En web fallback: devolvemos true (en producción implementar PIN modal)
    return Promise.resolve(true);
  }
}
