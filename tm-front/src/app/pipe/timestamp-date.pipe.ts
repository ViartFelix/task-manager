import {Pipe, PipeTransform} from "@angular/core";

export type TimestampDateAcceptedTypes = string | Date | undefined | null;

/**
 * Formats a timestamp into a human-readable date
 */
@Pipe({
  name: 'timestampDate',
  standalone: true
})
export class TimestampDatePipe implements PipeTransform {
  private readonly formatter = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'short',
    timeStyle: 'short'
  })

  transform(value: TimestampDateAcceptedTypes): string {
    if( !value ) {
      return '';
    }

    const date: Date = value instanceof Date
      ? value
      : new Date(value)

    return isNaN(date.getTime())
      ? ''
      : this.formatter.format(date)
  }
}
