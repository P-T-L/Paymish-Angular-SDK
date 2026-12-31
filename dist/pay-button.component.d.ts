import { EventEmitter } from "@angular/core";
import { type StartPayment } from "./checkout.service";
import * as i0 from "@angular/core";
/** `<paymish-pay-button [start]="startPayment" (failed)="...">Pay ₦5,000</paymish-pay-button>` */
export declare class PaymishPayButton {
    private readonly checkout;
    /** Asks your server to start the payment. */
    start: StartPayment;
    disabled: boolean;
    busyLabel: string;
    readonly failed: EventEmitter<unknown>;
    protected readonly busy: import("@angular/core").WritableSignal<boolean>;
    pay(): Promise<void>;
    static ɵfac: i0.ɵɵFactoryDeclaration<PaymishPayButton, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<PaymishPayButton, "paymish-pay-button", never, { "start": { "alias": "start"; "required": true; }; "disabled": { "alias": "disabled"; "required": false; }; "busyLabel": { "alias": "busyLabel"; "required": false; }; }, { "failed": "failed"; }, never, ["*"], true, never>;
}
