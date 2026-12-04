import {AuthError} from './auth';

/** Whole-selection rejection; callers must obtain a fresh smaller preview. */
export class ScheduleSelectionError extends AuthError {
    readonly code = 'schedule_selection_too_large';

    constructor(message: string, public limit: number) {
        super(409, message);
    }
}
