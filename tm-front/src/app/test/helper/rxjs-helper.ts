import {Observable, Subscription} from "rxjs";

export type MonitoredSubscriptionReturnType<T = unknown> = {
  next: jest.Mock<void, [value: T]>,
  error: jest.Mock<void, [err: unknown]>,
  complete: jest.Mock<void, []>,
  subscription: Subscription
}

/**
 * Attaches a subscription on the given observable and
 * mocks the "next", "error" and "complete" handlers to assert on their respective calls.
 * @param o
 */
export function subscribeWithSpies<T = unknown>(o: Observable<unknown>): MonitoredSubscriptionReturnType<T> {
  const next = jest.fn()
  const error = jest.fn()
  const complete = jest.fn()

  const subscription: Subscription = o.subscribe({ next, error, complete })

  return {
    next,
    error,
    complete,
    subscription
  }
}
