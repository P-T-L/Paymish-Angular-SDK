# Paymish Angular SDK

Take [Paymish](https://paymish.com) payments in an Angular app: a pay button that sends the customer to checkout, and a helper that reads the answer when they come back.

**Documentation:** https://docs.paymish.com

## Install

```bash
npm install github:P-T-L/Paymish-Angular-SDK
```

Needs Angular 19 or newer.

## How it works

1. The button asks **your server** to start a payment. The server holds the secret key and decides the amount.
2. The server calls Paymish and answers with the `authorization_url`.
3. The customer pays on the Paymish page and comes back to your `callback_url`.
4. Your page asks your server if the order is paid.

Never put your secret key in an Angular app. Everyone who opens the page can read it.

## Pay button

```ts
import { HttpClient } from "@angular/common/http";
import { Component, inject, signal } from "@angular/core";
import { PaymishPayButton, type StartedPayment } from "paymish-angular";

@Component({
  selector: "app-checkout",
  imports: [PaymishPayButton],
  template: `
    <paymish-pay-button [start]="start" (failed)="message.set('We could not start the payment.')">
      Pay ₦5,000
    </paymish-pay-button>
    <p>{{ message() }}</p>
  `,
})
export class CheckoutPage {
  private readonly http = inject(HttpClient);
  readonly message = signal("");
  readonly start = () => this.http.post<StartedPayment>("/api/orders/1042/pay", {});
}
```

The button has no styling of its own. Style the `paymish-pay-button` class, or use your own button and call `inject(PaymishCheckout).pay(start)`.

## When the customer comes back

```ts
import { HttpClient } from "@angular/common/http";
import { Component, inject, signal, type OnInit } from "@angular/core";
import { PaymishCheckout } from "paymish-angular";

@Component({ selector: "app-paid", template: `<p>{{ message() }}</p>` })
export class PaidPage implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly checkout = inject(PaymishCheckout);
  readonly message = signal("Checking your payment");

  ngOnInit(): void {
    const back = this.checkout.readReturn(); // { status, reference, transactionId }
    if (back?.status === "cancelled") {
      this.message.set("You cancelled the payment.");
      return;
    }
    // The status in the address bar is not proof. Your server has the answer.
    this.http.get<{ paid: boolean }>("/api/orders/1042").subscribe((order) => {
      this.message.set(order.paid ? "Paid. Thank you." : "Not paid yet.");
    });
  }
}
```

Your server gets the proof from `GET /api/transaction-service/external/v1/verify/{reference}`: the payment is good when `data.status` is `completed` and `data.amount` is what you charged.

## Test

```bash
npm test
npm run build
```

`dist` is kept in the repository so the package installs straight from GitHub. Build it again when you change `lib`.

## License

[ISC](LICENSE)
