import { Injectable } from '@nestjs/common';

// Symulowane dane - dostępne terminy dla lekarzy
const TERMINY: Record<string, string[]> = {
  'lekarz-1': ['2025-06-10 09:00', '2025-06-10 10:00', '2025-06-10 11:00'],
  'lekarz-2': ['2025-06-10 14:00', '2025-06-10 15:00'],
  'lekarz-3': [], // brak wolnych terminów
};

@Injectable()
export class AppService {
  sprawdzDostepnosc(lekarza_id: string, termin: string) {
    const dostepneTerminy = TERMINY[lekarza_id];

    // Lekarz nie istnieje w systemie
    if (dostepneTerminy === undefined) {
      return { dostepny: false, powod: 'Lekarz nie istnieje w systemie' };
    }

    // Sprawdź czy termin jest dostępny
    const czyDostepny = dostepneTerminy.includes(termin);

    if (czyDostepny) {
      return {
        dostepny: true,
        lekarza_id,
        termin,
        wiadomosc: 'Termin jest dostępny',
      };
    } else {
      return {
        dostepny: false,
        lekarza_id,
        termin,
        powod: 'Termin jest zajęty lub nie istnieje w harmonogramie',
        dostepneTerminy,
      };
    }
  }
}
