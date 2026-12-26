import { Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';
import { canBePaid } from '../../../classes/package';

@Component({
  selector: 'app-action-cell-render-package',
  imports: [],
  templateUrl: './action-cell-render-package.component.html',
  styleUrl: './action-cell-render-package.component.css',
})
export class ActionCellRenderPackageComponent implements ICellRendererAngularComp {

  params!: ICellRendererParams;
  canBePaid = canBePaid;

  agInit(params: ICellRendererParams): void {
    this.params = params;
  }

  // AG Grid calls this when the row data changes
  refresh(params: ICellRendererParams): boolean {
    this.params = params;
    return true;
  }

  onEdit(): void {
    this.params.context.componentParent.getOnePackage(this.params.data.id);
  }

  onPay(): void {
    this.params.context.componentParent.payPackage(this.params.data.packageCode);
  }
}
