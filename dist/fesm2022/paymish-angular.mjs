import { DOCUMENT } from '@angular/common';
import * as i0 from '@angular/core';
import { inject, Injectable, EventEmitter, signal, Output, Input, ChangeDetectionStrategy, Component } from '@angular/core';
import { isObservable, firstValueFrom } from 'rxjs';

class PaymishCheckout {
    document = inject(DOCUMENT);
    /** Starts a payment through your server, then sends the customer to checkout. */
    async pay(start) {
        const pending = start();
        const answer = await (isObservable(pending) ? firstValueFrom(pending) : pending);
        this.open("data" in answer ? answer.data?.authorization_url : answer.authorization_url);
    }
    /** Sends the customer to an `authorization_url` you already have. */
    open(authorizationUrl) {
        if (!isHttps(authorizationUrl)) {
            throw new Error("Paymish: your server did not return an https authorization_url.");
        }
        this.redirect(authorizationUrl);
    }
    /** Reads the answer on your callback page. Null when this is not a return from checkout. */
    readReturn(url = this.document.location.href) {
        const query = new URL(url, this.document.baseURI).searchParams;
        const status = query.get("status");
        const reference = query.get("reference");
        if (!status && !reference)
            return null;
        return {
            status: status === "success" || status === "cancelled" ? status : "unknown",
            reference,
            transactionId: query.get("transaction_id"),
        };
    }
    /** Separate so an app or a test can change how the page is left. */
    redirect(url) {
        this.document.location.assign(url);
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "19.2.25", ngImport: i0, type: PaymishCheckout, deps: [], target: i0.ɵɵFactoryTarget.Injectable });
    static ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "19.2.25", ngImport: i0, type: PaymishCheckout, providedIn: "root" });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "19.2.25", ngImport: i0, type: PaymishCheckout, decorators: [{
            type: Injectable,
            args: [{ providedIn: "root" }]
        }] });
function isHttps(url) {
    try {
        return typeof url === "string" && new URL(url).protocol === "https:";
    }
    catch {
        return false;
    }
}

/** `<paymish-pay-button [start]="startPayment" (failed)="...">Pay ₦5,000</paymish-pay-button>` */
class PaymishPayButton {
    checkout = inject(PaymishCheckout);
    /** Asks your server to start the payment. */
    start;
    disabled = false;
    busyLabel = "Please wait";
    failed = new EventEmitter();
    busy = signal(false);
    async pay() {
        if (this.busy() || this.disabled)
            return;
        this.busy.set(true);
        try {
            await this.checkout.pay(this.start);
            // Stays busy: the browser is leaving this page.
        }
        catch (error) {
            this.busy.set(false);
            this.failed.emit(error);
        }
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "19.2.25", ngImport: i0, type: PaymishPayButton, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "19.2.25", type: PaymishPayButton, isStandalone: true, selector: "paymish-pay-button", inputs: { start: "start", disabled: "disabled", busyLabel: "busyLabel" }, outputs: { failed: "failed" }, ngImport: i0, template: `<button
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
  </button>`, isInline: true, changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "19.2.25", ngImport: i0, type: PaymishPayButton, decorators: [{
            type: Component,
            args: [{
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
                }]
        }], propDecorators: { start: [{
                type: Input,
                args: [{ required: true }]
            }], disabled: [{
                type: Input
            }], busyLabel: [{
                type: Input
            }], failed: [{
                type: Output
            }] } });

/**
 * Generated bundle index. Do not edit.
 */

export { PaymishCheckout, PaymishPayButton };
//# sourceMappingURL=paymish-angular.mjs.map
