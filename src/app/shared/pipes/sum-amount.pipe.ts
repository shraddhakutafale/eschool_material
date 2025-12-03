import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'sumAmount'
})
export class SumAmountPipe implements PipeTransform {

  transform(value: any[]): number {
    if (!value || value.length === 0) {
      return 0; // Return 0 if the value is empty
    }

    return value.reduce((accumulator, fee) => {
      return accumulator + parseFloat(fee); // Convert amount to number and sum
    }, 0);
  }

}
