import {TimestampDatePipe} from "../../pipe/timestamp-date.pipe"
import {SpyInstance} from "../type/utils";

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
})
