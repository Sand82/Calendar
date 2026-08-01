export interface EventTime {
  hours: string;
  minutes: string;
}

export interface Event {
  id: string;
  data: Date;
  time: string;
  text: string;
}
