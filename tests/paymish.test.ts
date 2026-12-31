import { Injectable } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { of, throwError } from "rxjs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PaymishCheckout, PaymishPayButton, type StartPayment } from "../lib/src/index";

const link = "https://dashboard.paymish.com/checkout/abc";

@Injectable()
class TestCheckout extends PaymishCheckout {
  readonly visited: string[] = [];
  protected override redirect(url: string): void {
    this.visited.push(url);
  }
}

let checkout: TestCheckout;
beforeEach(() => {
  TestBed.configureTestingModule({
    providers: [TestCheckout, { provide: PaymishCheckout, useExisting: TestCheckout }],
  });
  checkout = TestBed.inject(TestCheckout);
});

describe("PaymishCheckout", () => {
  it("accepts the full Paymish response or only its data", async () => {
    await checkout.pay(() => of({ data: { authorization_url: link } }));
    await checkout.pay(async () => ({ authorization_url: link }));
    expect(checkout.visited).toEqual([link, link]);
  });

  it.each([undefined, "", "/checkout/abc", "http://x.test/a", "javascript:alert(1)"])(
    "refuses to open %j",
    (url) => {
      expect(() => checkout.open(url)).toThrow(/https/);
      expect(checkout.visited).toEqual([]);
    },
  );

  it("reads the return address", () => {
    expect(
      checkout.readReturn("https://shop.test/paid?status=success&reference=O-1&transaction_id=9"),
    ).toEqual({ status: "success", reference: "O-1", transactionId: "9" });
    expect(checkout.readReturn("https://shop.test/paid?status=cancelled")?.status).toBe("cancelled");
    expect(checkout.readReturn("https://shop.test/paid?status=paid")?.status).toBe("unknown");
    expect(checkout.readReturn("https://shop.test/paid")).toBeNull();
  });
});

describe("PaymishPayButton", () => {
  function render(start: StartPayment) {
    const fixture = TestBed.createComponent(PaymishPayButton);
    fixture.componentRef.setInput("start", start);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector("button") as HTMLButtonElement;
    return { fixture, button };
  }

  it("starts one payment however often it is pressed", async () => {
    const start = vi.fn(async () => ({ authorization_url: link }));
    const { fixture, button } = render(start);
    expect(button.textContent).toContain("Pay now");
    button.click();
    button.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(start).toHaveBeenCalledTimes(1);
    expect(checkout.visited).toEqual([link]);
    expect(button.disabled).toBe(true);
    expect(button.textContent).toContain("Please wait");
  });

  it("can be pressed again after a failure", async () => {
    const { fixture, button } = render(() => throwError(() => new Error("offline")));
    const failed = vi.fn();
    fixture.componentInstance.failed.subscribe(failed);
    button.click();
    await vi.waitFor(() => expect(failed).toHaveBeenCalledTimes(1));
    fixture.detectChanges();
    expect(button.disabled).toBe(false);
  });
});
