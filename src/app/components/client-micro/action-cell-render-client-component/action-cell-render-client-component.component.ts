import { Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'app-action-cell-render-client-component',
  imports: [],
  templateUrl: './action-cell-render-client-component.component.html',
  styleUrl: './action-cell-render-client-component.component.css',
})
export class ActionCellRenderClientComponentComponent implements ICellRendererAngularComp {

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
    this.params.context.componentParent.getOneClient(this.params.data.id);
  }

  onDelete(): void {
    this.params.context.componentParent.deletingClient(this.params.data);
  }

  onNewPackage(): void {
    this.params.context.componentParent.newPackage(this.params.data.id);
  }
}
