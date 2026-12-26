import { Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'app-action-cell-render-account',
  imports: [],
  templateUrl: './action-cell-render-account.component.html',
  styleUrl: './action-cell-render-account.component.css',
})
export class ActionCellRenderAccountComponent implements ICellRendererAngularComp {

  params!: ICellRendererParams;

  agInit(params: ICellRendererParams): void {
    this.params = params;
  }

  // AG Grid calls this when the row data changes
  refresh(params: ICellRendererParams): boolean {
    this.params = params;
    return true;
  }

  onEdit(): void {
    this.params.context.componentParent.getOneAccount(this.params.data.id);
  }
}
