import { Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'app-action-cell-render-travel',
  imports: [],
  templateUrl: './action-cell-render-travel.component.html',
  styleUrl: './action-cell-render-travel.component.css',
})
export class ActionCellRenderTravelComponent implements ICellRendererAngularComp {

  params!: ICellRendererParams;

  agInit(params: ICellRendererParams): void {
    this.params = params;
  }

  // AG Grid calls this when the row data changes
  refresh(params: ICellRendererParams): boolean {
    this.params = params;
    return true;
  }

  onChangeStatus(): void {
    this.params.context.componentParent.changingStatus(this.params.data);
  }

  onDelete(): void {
    this.params.context.componentParent.deletingTravel(this.params.data);
  }
}
