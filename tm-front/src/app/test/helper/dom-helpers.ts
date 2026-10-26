/**
 * Type into the input the given value and triggers the associated event.
 */
export function typeInto(root: HTMLElement, testId: string, value: string, event: 'input' | 'change' = 'input') {
  const el = root.querySelector<HTMLInputElement>(`[data-testid="${testId}"]`)!
  el.value = value
  el.dispatchEvent(new Event(event))
}
