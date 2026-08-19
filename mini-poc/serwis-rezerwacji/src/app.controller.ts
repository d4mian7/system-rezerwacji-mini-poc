import { Controller, Get, Post, Body } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  // Endpoint zdrowia
  @Get('health')
  health() {
    return { status: 'ok', serwis: 'Serwis Rezerwacji Wizyt', port: 3000 };
  }

  // Pobierz wszystkie rezerwacje
  @Get('rezerwacje')
  pobierzRezerwacje() {
    return this.appService.pobierzRezerwacje();
  }

  // Główny endpoint - rezerwacja wizyty
  // Wywołuje Serwis Harmonogramów przez HTTP i obsługuje błędy/timeout
  @Post('rezerwacja')
  async zarezerwuj(@Body() body: { pacjent_id: string; lekarza_id: string; termin: string }) {
    const { pacjent_id, lekarza_id, termin } = body;

    if (!pacjent_id || !lekarza_id || !termin) {
      return {
        sukces: false,
        blad: 'BRAKUJACE_DANE',
        wiadomosc: 'Wymagane pola: pacjent_id, lekarza_id, termin',
        przyklad: {
          pacjent_id: 'pacjent-123',
          lekarza_id: 'lekarz-1',
          termin: '2025-06-10 09:00',
        },
      };
    }

    return this.appService.zarezerwujWizyte(pacjent_id, lekarza_id, termin);
  }
}
