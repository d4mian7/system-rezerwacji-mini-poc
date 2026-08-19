import { Injectable } from '@nestjs/common';
import axios from 'axios';

// Adres Serwisu Harmonogramów
const HARMONOGRAM_URL = 'http://localhost:3001/harmonogram';
// Timeout - jeśli Serwis Harmonogramów nie odpowie w 3 sekundy, zgłaszamy błąd
const TIMEOUT_MS = 3000;

// Prosta symulacja bazy rezerwacji (w pamięci)
const REZERWACJE: Array<{
  id: string;
  pacjent_id: string;
  lekarza_id: string;
  termin: string;
}> = [];

@Injectable()
export class AppService {
  async zarezerwujWizyte(pacjent_id: string, lekarza_id: string, termin: string) {
    console.log(`\n📨 Nowe żądanie rezerwacji: pacjent=${pacjent_id}, lekarz=${lekarza_id}, termin=${termin}`);

    // KROK 1: Wywołaj Serwis Harmonogramów (komunikacja między serwisami)
    let odpowiedzHarmonogramu: any;
    try {
      console.log(`🔗 Wywołuję Serwis Harmonogramów: ${HARMONOGRAM_URL}`);
      const response = await axios.get(HARMONOGRAM_URL, {
        params: { lekarza_id, termin },
        timeout: TIMEOUT_MS, // obsługa timeoutu
      });
      odpowiedzHarmonogramu = response.data;
      console.log(`✅ Odpowiedź Serwisu Harmonogramów:`, odpowiedzHarmonogramu);
    } catch (error) {
      // OBSŁUGA BŁĘDU / TIMEOUTU
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.error(`⏱️  TIMEOUT: Serwis Harmonogramów nie odpowiedział w ${TIMEOUT_MS}ms`);
        return {
          sukces: false,
          blad: 'TIMEOUT',
          wiadomosc: `Serwis Harmonogramów nie odpowiedział w ciągu ${TIMEOUT_MS / 1000} sekund. Spróbuj ponownie.`,
        };
      }

      if (error.code === 'ECONNREFUSED') {
        console.error(`🔴 BŁĄD POŁĄCZENIA: Serwis Harmonogramów jest niedostępny (port 3001)`);
        return {
          sukces: false,
          blad: 'SERWIS_NIEDOSTEPNY',
          wiadomosc: 'Serwis Harmonogramów Lekarzy jest aktualnie niedostępny. Spróbuj ponownie później.',
        };
      }

      console.error(`❌ Nieoczekiwany błąd:`, error.message);
      return {
        sukces: false,
        blad: 'NIEZNANY_BLAD',
        wiadomosc: 'Wystąpił nieoczekiwany błąd podczas sprawdzania dostępności terminu.',
      };
    }

    // KROK 2: Sprawdź czy termin jest dostępny
    if (!odpowiedzHarmonogramu.dostepny) {
      console.log(`❌ Termin niedostępny: ${odpowiedzHarmonogramu.powod}`);
      return {
        sukces: false,
        blad: 'TERMIN_NIEDOSTEPNY',
        wiadomosc: odpowiedzHarmonogramu.powod,
        dostepneTerminy: odpowiedzHarmonogramu.dostepneTerminy ?? [],
      };
    }

    // KROK 3: Zapisz rezerwację
    const nowaRezerwacja = {
      id: `REZ-${Date.now()}`,
      pacjent_id,
      lekarza_id,
      termin,
    };
    REZERWACJE.push(nowaRezerwacja);
    console.log(`✅ Rezerwacja zapisana:`, nowaRezerwacja);

    return {
      sukces: true,
      wiadomosc: 'Wizyta zarezerwowana pomyślnie',
      rezerwacja: nowaRezerwacja,
    };
  }

  pobierzRezerwacje() {
    return {
      liczba: REZERWACJE.length,
      rezerwacje: REZERWACJE,
    };
  }
}
