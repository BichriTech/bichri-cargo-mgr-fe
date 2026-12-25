import { Injectable } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
 

@Injectable({
  providedIn: 'root',
})
export class ErrorService {
  constructor(private toaster:ToastrService) {}

  public displayError(error:any){
    const serverMessage = this.readServerMessage(error);

    if(serverMessage) {
      this.toaster.error(serverMessage, 'Erreur')
    }
    else if (error.message){
      this.toaster.error(error.message, 'Error')
    }
    else {
      this.toaster.error('Erreur interne inconnue !', 'Erreur');
    }
  }

  // Calls made with responseType 'text' receive the error as text, not as an object
  private readServerMessage(error: any): string | undefined {
    if (typeof error.error !== 'string') {
      return error.error?.message;
    }
    try {
      return JSON.parse(error.error)?.message;
    } catch {
      return undefined;
    }
  }
}
