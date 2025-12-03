import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SelectionService {

  constructor() { }

  // Toggle a row in the selectedList
  toggleSelection(item: any, selectedList: any[]): any[] {
    const index = selectedList.indexOf(item);
    if (index === -1) {
      selectedList.push(item); // Add item if not already selected
    } else {
      selectedList.splice(index, 1); // Remove item if already selected
    }
    return [...selectedList]; // Return the updated selected list
  }

  // Select all items
  selectAll(list: any[], selectedList: any[]): any[] {
    // If some items are selected, select all
    if (selectedList.length < list.length) {
      return [...list]; // Select all items
    }
    return []; // Otherwise, deselect all
  }

  // Check if all items are selected
  isAllSelected(list: any[], selectedList: any[]): boolean {
    return selectedList.length === list.length;
  }

  // Check if some items are selected
  isSomeSelected(list: any[], selectedList: any[]): boolean {
    return selectedList.length > 0 && selectedList.length < list.length;
  }

  // Clear selected items
  clearSelection(): any[] {
    return [];
  }
}
