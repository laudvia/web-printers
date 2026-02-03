import type { Plastic } from "./IPlastic";
import type { Model } from "./IModel";


export interface Printer {
    id: number;
    brand: string;
    modelNumber: string;
    plastic: Plastic | null;
    queue: Array<Model>;
    isPrinting: boolean;
    error: string | null;
    printSpeed: number;
    selectedModel: Model|null;
    progress: number;
  }
