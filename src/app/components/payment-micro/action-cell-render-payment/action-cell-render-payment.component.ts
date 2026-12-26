import { Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'app-action-cell-render-payment',
  imports: [],
  templateUrl: './action-cell-render-payment.component.html',
  styleUrl: './action-cell-render-payment.component.css',
})
export class ActionCellRenderPaymentComponent implements ICellRendererAngularComp {

  params!: ICellRendererParams;

  agInit(params: ICellRendererParams): void {
    this.params = params;
  }

  // AG Grid calls this when the row data changes
  refresh(params: ICellRendererParams): boolean {
    this.params = params;
    return true;
  }

  onCancel(): void {
    this.params.context.componentParent.cancelingPayment(this.params.data);
  }
}
