import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'shortenId'
})
export class ShortenIdPipe implements PipeTransform {

  transform(value: string, length: number = 6): string {
    if (!value) return '';
    
    // Format: ABC...XYZ
    if (value.length <= length) return value;
    
    const charsToShow = length - 3;
    const start = value.substring(0, Math.ceil(charsToShow/2));
    const end = value.substring(value.length - Math.floor(charsToShow/2));
    
    return `${start}...${end}`;
  }

}
