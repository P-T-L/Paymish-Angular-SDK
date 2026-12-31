import { DOCUMENT } from "@angular/common";
import { inject, Injectable } from "@angular/core";
import { firstValueFrom, isObservable, type Observable } from "rxjs";

/** What your server answers: the Paymish response, or only its `data`. */
export type StartedPayment =
  | { authorization_url: string }
  | { data: { authorization_url: string } };

/** Asks your own server to start the payment. The secret key and the amount stay there. */
export type StartPayment = () => Observable<StartedPayment> | Promise<StartedPayment>;

export interface PaymishReturn {
  /** What the checkout page said. It is not proof: check the reference on your server. */
  status: "success" | "cancelled" | "unknown";
  reference: string | null;
  transactionId: string | null;
}

@Injectable({ providedIn: "root" })
export class PaymishCheckout {
  private readonly document = inject(DOCUMENT);

  /** Starts a payment through your server, then sends the customer to checkout. */
  async pay(start: StartPayment): Promise<void> {
    const pending = start();
    const answer = await (isObservable(pending) ? firstValueFrom(pending) : pending);
    this.open("data" in answer ? answer.data?.authorization_url : answer.authorization_url);
  }

  /** Sends the customer to an `authorization_url` you already have. */
  open(authorizationUrl: string | undefined): void {
    if (!isHttps(authorizationUrl)) {
      throw new Error("Paymish: your server did not return an https authorization_url.");
    }
    this.redirect(authorizationUrl);
  }

  /** Reads the answer on your callback page. Null when this is not a return from checkout. */
  readReturn(url: string = this.document.location.href): PaymishReturn | null {
    const query = new URL(url, this.document.baseURI).searchParams;
    const status = query.get("status");
    const reference = query.get("reference");
    if (!status && !reference) return null;
    return {
      status: status === "success" || status === "cancelled" ? status : "unknown",
      reference,
      transactionId: query.get("transaction_id"),
    };
  }

  /** Separate so an app or a test can change how the page is left. */
  protected redirect(url: string): void {
    this.document.location.assign(url);
  }
}

function isHttps(url: unknown): url is string {
  try {
    return typeof url === "string" && new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}
