import { Controller, Get } from '@nestjs/common'
import { SpacesService } from './spaces.service.js'

@Controller('spaces')
export class SpacesController {
  constructor(private spacesService: SpacesService) {}

  // Public: the booking form needs the list before anyone logs in
  @Get()
  findAll() {
    return this.spacesService.findAll()
  }
}
