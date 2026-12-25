import { Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'app-action-cell-render-provider',
  imports: [],
  templateUrl: './action-cell-render-provider.component.html',
  styleUrl: './action-cell-render-provider.component.css',
})
export class ActionCellRenderProviderComponent implements ICellRendererAngularComp {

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
    this.params.context.componentParent.getOneProvider(this.params.data.id);
  }

  onDelete(): void {
    this.params.context.componentParent.deletingProvider(this.params.data);
  }
}
