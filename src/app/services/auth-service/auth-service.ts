import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { LocalStorage } from '../localStorage-service/local-storage';
import { config } from '../../config/config';
import { ToastService } from '../toast-service/toast-service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  localStorage = inject(LocalStorage);
  router = inject(Router);
  toastService = inject(ToastService);
  token = this.localStorage.getInfoFromLocalStorage(config.storageKey.token);
  userInfo = this.localStorage.getInfoFromLocalStorage(config.storageKey.user);
  loginStatus = signal<boolean>(!!this.token);
  myTask = signal(false);
  subResponsible = signal(false);

  setSession(userInfo: any, token: any): void {
    this.localStorage.setInfoToLocalStorage(userInfo, token);
    this.userInfo = userInfo;
    this.token = token;
    this.loginStatus.set(!!token);
  }

  logOut(): void {
    this.loginStatus.set(false);
    this.localStorage.clearLocalStorage();
    this.token = null;
    this.userInfo = null;
    this.toastService.show('Logged out successfully');
    void this.router.navigate(['/login']);
  }
}
