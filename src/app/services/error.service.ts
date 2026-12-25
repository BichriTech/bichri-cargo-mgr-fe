import { Injectable } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
 

@Injectable({
  providedIn: 'root',
})
export class ErrorService {
  constructor(private toaster:ToastrService) {}

  public displayError(error:any){
    if(error.error && error.error.message) {
      this.toaster.error(error.error.message, 'Erreur')
    }
    else if (error.message){
      this.toaster.error(error.message, 'Error')
    }
    else {
      this.toaster.error('Erreur interne inconnue !', 'Erreur');
    }
  }
}
