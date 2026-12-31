import { type Observable } from "rxjs";
import * as i0 from "@angular/core";
/** What your server answers: the Paymish response, or only its `data`. */
export type StartedPayment = {
    authorization_url: string;
} | {
    data: {
        authorization_url: string;
    };
};
/** Asks your own server to start the payment. The secret key and the amount stay there. */
export type StartPayment = () => Observable<StartedPayment> | Promise<StartedPayment>;
export interface PaymishReturn {
    /** What the checkout page said. It is not proof: check the reference on your server. */
    status: "success" | "cancelled" | "unknown";
    reference: string | null;
    transactionId: string | null;
}
export declare class PaymishCheckout {
    private readonly document;
    /** Starts a payment through your server, then sends the customer to checkout. */
    pay(start: StartPayment): Promise<void>;
    /** Sends the customer to an `authorization_url` you already have. */
    open(authorizationUrl: string | undefined): void;
    /** Reads the answer on your callback page. Null when this is not a return from checkout. */
    readReturn(url?: string): PaymishReturn | null;
    /** Separate so an app or a test can change how the page is left. */
    protected redirect(url: string): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<PaymishCheckout, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<PaymishCheckout>;
}
