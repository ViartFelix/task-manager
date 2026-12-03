/**
 * Type that simplifies the jest.SpyInstance type.
 *
 */
export type SpyInstance<T extends (...args: never) => unknown> = jest.SpyInstance<ReturnType<T>, Parameters<T>>

export type MockInstance<T extends (...args: never) => unknown> = jest.Mock<ReturnType<T>, Parameters<T>>
