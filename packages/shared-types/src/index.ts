export interface WorkingHour {
  start: string; 
  end: string;   
}

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type WorkingHours = Partial<Record<DayOfWeek, WorkingHour[]>>;

export interface OrganizerSettingsDto {
  meetingDuration: number;
  bufferBefore: number;
  bufferAfter: number;
  minNoticeHours: number;
  workingHours: WorkingHours;
  timezone: string; 
}