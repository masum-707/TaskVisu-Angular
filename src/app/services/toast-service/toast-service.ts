import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  message = signal('');
  private timeoutId: ReturnType<typeof setTimeout> | undefined;

  show(message: string): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }

    this.message.set(message);
    this.timeoutId = setTimeout(() => {
      this.message.set('');
      this.timeoutId = undefined;
    }, 3000);
  }
}
