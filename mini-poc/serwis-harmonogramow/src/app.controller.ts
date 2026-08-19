import { Controller, Get, Query } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  // Endpoint zdrowia - wymagany przez dokumentację (health-check)
  @Get('health')
  health() {
    return { status: 'ok', serwis: 'Serwis Harmonogramów Lekarzy', port: 3001 };
  }

  // Główny endpoint - sprawdza dostępność terminu
  // Przykład: GET /harmonogram?lekarza_id=lekarz-1&termin=2025-06-10 09:00
  @Get('harmonogram')
  sprawdzDostepnosc(
    @Query('lekarza_id') lekarza_id: string,
    @Query('termin') termin: string,
  ) {
    if (!lekarza_id || !termin) {
      return {
        blad: 'Wymagane parametry: lekarza_id oraz termin',
        przyklad: '/harmonogram?lekarza_id=lekarz-1&termin=2025-06-10 09:00',
      };
    }
    return this.appService.sprawdzDostepnosc(lekarza_id, termin);
  }
}
