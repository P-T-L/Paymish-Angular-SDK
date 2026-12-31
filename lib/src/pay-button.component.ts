import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  inject,
  Input,
  Output,
  signal,
} from "@angular/core";
import { PaymishCheckout, type StartPayment } from "./checkout.service";

/** `<paymish-pay-button [start]="startPayment" (failed)="...">Pay ₦5,000</paymish-pay-button>` */
@Component({
  selector: "paymish-pay-button",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button
    type="button"
    class="paymish-pay-button"
    [disabled]="disabled || busy()"
    [attr.aria-busy]="busy()"
    (click)="pay()"
  >
    @if (busy()) {
      {{ busyLabel }}
    } @else {
      <ng-content>Pay now</ng-content>
    }
  </button>`,
})
export class PaymishPayButton {
  private readonly checkout = inject(PaymishCheckout);

  /** Asks your server to start the payment. */
  @Input({ required: true }) start!: StartPayment;
  @Input() disabled = false;
  @Input() busyLabel = "Please wait";
  @Output() readonly failed = new EventEmitter<unknown>();

  protected readonly busy = signal(false);

  async pay(): Promise<void> {
    if (this.busy() || this.disabled) return;
    this.busy.set(true);
    try {
      await this.checkout.pay(this.start);
      // Stays busy: the browser is leaving this page.
    } catch (error) {
      this.busy.set(false);
      this.failed.emit(error);
    }
  }
}
