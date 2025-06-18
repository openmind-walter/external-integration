import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class SignatureService {
  
  sortObject(obj: Record<string, any>): Record<string, any> {
    const sortedKeys = Object.keys(obj).sort();
    const sortedObject: Record<string, any> = {};
    
    sortedKeys.forEach((key) => {
      const value = obj[key];
      if (value instanceof Object && !Array.isArray(value)) {
        sortedObject[key] = this.sortObject(value);
      } else {
        sortedObject[key] = value;
      }
    });
    
    return sortedObject;
  }

  implodeRecursive(input: any, separator = ''): string {
    if (input === null || input === undefined) {
      return '';
    }
  
    if (typeof input === 'object') {
      const values = Array.isArray(input) ? input : Object.values(input);
      const parts: string[] = [];
  
      for (const val of values) {
        const part = this.implodeRecursive(val, separator);
        if (part !== '') {
          parts.push(part);
        }
      }
  
      return parts.join(separator); 
    }
  
    return String(input);
  }
  
  

  getSignature(params: Record<string, any>, secretKey: string): string {
    const sortedParams = this.sortObject(params);
    const paramString = this.implodeRecursive(sortedParams, '');
    console.log(" this is param"+ paramString)
    const finalString = paramString + secretKey;
    return this.sha256(finalString);
  }

  private sha256(data: string): string {
    const a= crypto.createHash('sha256').update(data).digest('hex');
    console.log("this is the segniture"+a)
    return a;
  }
}