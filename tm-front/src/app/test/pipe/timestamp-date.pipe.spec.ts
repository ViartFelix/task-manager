import {TimestampDateAcceptedTypes, TimestampDatePipe} from "../../pipe/timestamp-date.pipe"
import {SpyInstance} from "../type/utils";

const invalidValues: { caseName: string, value: TimestampDateAcceptedTypes }[] = [
  { caseName: 'empty string', value: '' },
  { caseName: 'null', value: null },
  { caseName: 'undefined', value: undefined },
  { caseName: 'invalid Date instance (NaN)', value: new Date(NaN) },
  { caseName: 'Date instance beyond max representable date', value: new Date(8.64e15 + 1) },
  { caseName: 'non-date string', value: 'not-a-date' },
  { caseName: 'whitespace-only string', value: '   ' },
  { caseName: 'out-of-range month and day', value: '2024-13-45' },
  { caseName: 'out-of-range hour', value: '2024-01-01T25:00:00Z' },
  { caseName: 'out-of-range minute', value: '2024-06-15T12:60:00Z' },
  { caseName: 'string beyond max representable date', value: '+275760-09-13T00:00:00.001Z' },
]

const now: Date = new Date();

const validValues: { caseName: string, value: TimestampDateAcceptedTypes, expectedDate: Date }[] = [
  // Date instances
  { caseName: 'current Date instance', value: now, expectedDate: now },
  { caseName: 'local Date instance', value: new Date(2024, 0, 15, 10, 30), expectedDate: new Date(2024, 0, 15, 10, 30) },
  { caseName: 'epoch Date instance (timestamp 0)', value: new Date(0), expectedDate: new Date(0) },
  { caseName: 'Date instance before epoch (negative timestamp)', value: new Date(-1), expectedDate: new Date(-1) },
  { caseName: 'max representable Date instance', value: new Date(8.64e15), expectedDate: new Date(8.64e15) },
  { caseName: 'min representable Date instance', value: new Date(-8.64e15), expectedDate: new Date(-8.64e15) },

  // ISO strings
  { caseName: 'full UTC ISO string', value: '2024-06-15T14:45:00.000Z', expectedDate: new Date(Date.UTC(2024, 5, 15, 14, 45)) },
  { caseName: 'date-only ISO string (UTC midnight)', value: '2024-01-01', expectedDate: new Date(Date.UTC(2024, 0, 1)) },
  { caseName: 'ISO string with timezone offset', value: '2024-06-15T23:59:59+02:00', expectedDate: new Date(Date.UTC(2024, 5, 15, 21, 59, 59)) },
  { caseName: 'leap day ISO string', value: '2024-02-29T12:00:00Z', expectedDate: new Date(Date.UTC(2024, 1, 29, 12)) },
  { caseName: 'last millisecond before epoch string', value: '1969-12-31T23:59:59.999Z', expectedDate: new Date(-1) },
  { caseName: 'epoch string', value: '1970-01-01T00:00:00.000Z', expectedDate: new Date(0) },
  { caseName: 'extended-year string (max representable date)', value: '+275760-09-13T00:00:00.000Z', expectedDate: new Date(8.64e15) },
]

describe("Timestamp Date pipe", () => {
  let pipe: TimestampDatePipe;
  let dateTimeFormatSpy: SpyInstance<Intl.DateTimeFormat["format"]>

  // ---

  function callPipe(value: string | Date | undefined | null): string {
    return pipe.transform(value)
  }

  // ---

  beforeEach(() => {
    pipe = new TimestampDatePipe()
    dateTimeFormatSpy = jest.spyOn(pipe['formatter'], 'format')
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  describe("falsy and invalid values", () => {
    describe.each(invalidValues)("when the pipe is given $caseName ($value)", ({ value }) => {
      it('should return an empty string', () => {
        expect(callPipe(value)).toBe('')
      });

      it('should not call the date formatter', () => {
        callPipe(value)

        expect(dateTimeFormatSpy).not.toHaveBeenCalled()
      });
    })
  })

  describe("valid values", () => {
    describe.each(validValues)("with $caseName ($value)", ({ value, expectedDate }) => {
      it('should call the formatter', () => {
        dateTimeFormatSpy.mockReturnValue('i-am-a-controlled-date')

        callPipe(value)

        expect(dateTimeFormatSpy).toHaveBeenCalledTimes(1)
        expect(dateTimeFormatSpy).toHaveBeenCalledWith(expectedDate)
      });

      it('should return the expected return value (not an invalid value)', () => {
        dateTimeFormatSpy.mockReturnValue('i am a human-readable date !')

        expect(callPipe(value)).toBe('i am a human-readable date !')
      });
    })
  })

  describe("date string format", () => {
    it('should use short date and time styles', () => {
      const options = pipe['formatter'].resolvedOptions()

      expect(options.dateStyle).toBe('short')
      expect(options.timeStyle).toBe('short')
    })
  })
})
