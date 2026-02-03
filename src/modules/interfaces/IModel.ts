export interface Model {
    id: string | number;
    name: string;
    plasticLength: number;
    inQueue: boolean;
    status: string;
    progress?: number;
    perimeterLength?: number;
    printingTime?: number;
    createdAt: string | number | Date;
    plasticColor?: string;
    remainingTime?: number;
    color?: string;
  }
