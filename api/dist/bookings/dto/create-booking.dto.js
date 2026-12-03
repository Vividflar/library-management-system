var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsInt, IsISO8601, Matches, Min } from 'class-validator';
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
export class CreateBookingDto {
    spaceId;
    date;
    startTime;
    endTime;
}
__decorate([
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], CreateBookingDto.prototype, "spaceId", void 0);
__decorate([
    Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date must be in YYYY-MM-DD format' }),
    IsISO8601({ strict: true }, { message: 'date must be a real calendar date' }),
    __metadata("design:type", String)
], CreateBookingDto.prototype, "date", void 0);
__decorate([
    Matches(TIME_PATTERN, { message: 'startTime must be in HH:MM (24-hour) format' }),
    __metadata("design:type", String)
], CreateBookingDto.prototype, "startTime", void 0);
__decorate([
    Matches(TIME_PATTERN, { message: 'endTime must be in HH:MM (24-hour) format' }),
    __metadata("design:type", String)
], CreateBookingDto.prototype, "endTime", void 0);
//# sourceMappingURL=create-booking.dto.js.map