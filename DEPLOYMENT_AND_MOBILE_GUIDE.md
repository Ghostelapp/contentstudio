# 🚀 Instrukcja Wdrożenia Serwera (VPS) oraz Generowania Aplikacji Mobilnych (APK / iOS)

Przejrzysta instrukcja krok po kroku dla osób początkujących, jak wdrożyć pełny projekt na własnym serwerze produkcyjnym (VPS) oraz wygenerować gotowe aplikacje mobilne na systemy **Android (.apk)** i **iOS (iPhone)**.

---

## 📋 Spis Treści
1. [Wdrożenie Aplikacji na Serwerze VPS (Ubuntu)](#1-wdrożenie-aplikacji-na-serwerze-vps-ubuntu)
   - [Krok 1.1: Połączenie z serwerem](#krok-11-połączenie-z-serwerem)
   - [Krok 1.2: Instalacja środowiska (Node.js & Git)](#krok-12-instalacja-środowiska-nodejs--git)
   - [Krok 1.3: Pobranie kodu i instalacja zależności](#krok-13-pobranie-kodu-i-instalacja-zależności)
   - [Krok 1.4: Konfiguracja zmiennych środowiskowych (.env)](#krok-14-konfiguracja-zmiennych-środowiskowych-env)
   - [Krok 1.5: Uruchomienie ciągłe aplikacji (PM2)](#krok-15-uruchomienie-ciągłe-aplikacji-pm2)
   - [Krok 1.6: Konfiguracja własnej domeny i HTTPS (Nginx + SSL)](#krok-16-konfiguracja-własnej-domeny-i-https-nginx--ssl)
2. [Generowanie Aplikacji Mobilnych (CapacitorJS)](#2-generowanie-aplikacji-mobilnych-capacitorjs)
   - [Krok 2.1: Inicjalizacja Capacitora](#krok-21-inicjalizacja-capacitora)
   - [📱 Generowanie pliku APK na Androida](#-generowanie-pliku-apk-na-androida)
   - [🍏 Generowanie aplikacji na iOS (iPhone / iPad)](#-generowanie-aplikacji-na-ios-iphone--ipad)

---

## 1. Wdrożenie Aplikacji na Serwerze VPS (Ubuntu)

### Wymagania wstępne:
- Tani serwer VPS (np. Hetzner, DigitalOcean, OVH) z czystym systemem **Ubuntu 22.04 LTS** lub **24.04 LTS**.
- Własna domena internetowa (np. z OVH, Cyberfolks itp.) skierowana rekordem A na adres IP Twojego serwera VPS.

---

### Krok 1.1: Połączenie z serwerem
Otwórz program **Terminal** (na systemie macOS/Linux) lub **PuTTY / PowerShell** (na systemie Windows) i wpisz:

```bash
ssh root@TWOJ_ADRES_IP_SERWERA
```
*(Zastąp `TWOJ_ADRES_IP_SERWERA` adresem IP otrzymanym od dostawcy VPS).*

---

### Krok 1.2: Instalacja środowiska (Node.js & Git)
Wklej poniższy blok komend w terminalu serwera, aby zaktualizować system i zainstalować środowisko Node.js 20 LTS:

```bash
# Aktualizacja pakietów systemowych
sudo apt update && sudo apt upgrade -y

# Pobranie i instalacja Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs git build-essential

# Weryfikacja instalacji
node -v
npm -v
```

---

### Krok 1.3: Pobranie kodu i instalacja zależności
1. Przejdź do katalogu aplikacji lub sklonuj kod ze swojego repozytorium:
```bash
# Utwórz katalog aplikacji i przejdź do niego
mkdir -p /var/www/ai-content-studio
cd /var/www/ai-content-studio

# Jeśli używasz Git:
# git clone https://github.com/twoj-user/twoje-repo.git .
```

2. Zainstaluj wszystkie biblioteki projektu:
```bash
npm install
```

---

### Krok 1.4: Konfiguracja zmiennych środowiskowych (.env)
Stwórz plik konfiguracyjny `.env`:

```bash
nano .env
```

Wklej do niego klucze konfiguracyjne (minimum `PORT` oraz Twój klucz `GEMINI_API_KEY` pobrany z [Google AI Studio](https://aistudio.google.com/)):

```env
PORT=3000
NODE_ENV=production
GEMINI_API_KEY=AIzaSy...TWÓJ_KLUCZ_GEMINI...
```

*Aby zapisać plik w edytorze nano:*
- Naciśnij `CTRL + O`, potem naciśnij `ENTER`
- Wyjdź naciskając `CTRL + X`

---

### Krok 1.5: Uruchomienie ciągłe aplikacji (PM2)
Zbuduj aplikację produkcyjną i uruchom ją w tle za pomocą menedżera procesów **PM2**:

```bash
# 1. Kompilacja projektu
npm run build

# 2. Globalna instalacja menedżera PM2
sudo npm install -g pm2

# 3. Uruchomienie serwera aplikacji
pm2 start dist/server.cjs --name "ai-content-studio"

# 4. Zapamiętanie procesu po restarcie serwera
pm2 save
pm2 startup
```

Aplikacja działa teraz na serwerze pod adresem `http://localhost:3000`.

---

### Krok 1.6: Konfiguracja własnej domeny i HTTPS (Nginx + SSL)
Aby strona była dostępna publicznie pod bezpiecznym adresem `https://twojadomena.pl`:

1. Zainstaluj serwer www Nginx oraz Certbot:
```bash
sudo apt install -y nginx certbot python3-certbot-nginx
```

2. Edytuj domyślną konfigurację Nginx:
```bash
sudo nano /etc/nginx/sites-available/default
```

3. Wklej poniższą konfigurację (zastąp `twojadomena.pl` swoją prawdziwą domeną):
```nginx
server {
    listen 80;
    server_name twojadomena.pl www.twojadomena.pl;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

4. Zapisz plik (`CTRL + O` -> `ENTER` -> `CTRL + X`) i przetestuj konfigurację:
```bash
# Przetestuj poprawność
sudo nginx -t

# Zrestartuj Nginx
sudo systemctl restart nginx

# Wygeneruj bezpłatny certyfikat SSL Let's Encrypt
sudo certbot --nginx -d twojadomena.pl -d www.twojadomena.pl
```

**Gratulacje! Twoja strona działa pod bezpiecznym adresem `https://twojadomena.pl`!**

---

## 2. Generowanie Aplikacji Mobilnych (CapacitorJS)

Dzięki bibliotece **CapacitorJS** możesz przekształcić tę aplikację w natywne aplikacje gotowe do instalacji na telefonach lub publikacji w Google Play / App Store.

### Krok 2.1: Inicjalizacja Capacitora
Uruchom te komendy na swoim komputerze w folderze projektu:

```bash
# 1. Instalacja rdzenia Capacitora
npm install @capacitor/core @capacitor/cli

# 2. Inicjalizacja projektu mobilnego
npx cap init "AI Content Studio" "com.twojadomena.aistudio"
```

Otwórz utworzony plik `capacitor.config.json` i skonfiguruj adres URL wskazujący na Twój produkcyjny serwer:

```json
{
  "appId": "com.twojadomena.aistudio",
  "appName": "AI Content Studio",
  "webDir": "dist",
  "server": {
    "url": "https://twojadomena.pl",
    "cleartext": true
  }
}
```

---

### 📱 Generowanie pliku APK na Androida

1. Dodaj obsługę Androida do projektu:
```bash
npm install @capacitor/android
npx cap add android
```

2. Pobierz i zainstaluj darmowy program **[Android Studio](https://developer.android.com/studio)**.

3. Otwórz projekt w Android Studio wpisując w terminalu:
```bash
npx cap open android
```

4. **Wygenerowanie pliku `.apk`:**
   - Poczekaj, aż Android Studio pobierze pakiety (pasek na dole).
   - W górnym menu programu kliknij **Build** -> **Build Bundle(s) / APK(s)** -> **Build APK(s)**.
   - Po 1-2 minutach po prawej stronie na dole pojawi się powiadomienie *APK generated successfully*.
   - Kliknij niebieski napis **locate** — otworzy się folder z wygenerowanym plikiem `app-debug.apk`.
   - Prześlij ten plik na dowolny telefon z Androidem i zainstaluj aplikację!

---

### 🍏 Generowanie aplikacji na iOS (iPhone / iPad)

*Wymagania: Komputer Mac z systemem macOS oraz zainstalowanym darmowym programem Xcode z App Store.*

1. Dodaj obsługę systemu iOS:
```bash
npm install @capacitor/ios
npx cap add ios
```

2. Otwórz projekt w programie **Xcode**:
```bash
npx cap open ios
```

3. **Uruchomienie / Budowanie na iPhone:**
   - Podłącz swój telefon iPhone kablem do Maca (lub wybierz symulator w górnym menu).
   - W Xcode kliknij główny projekt w drzewie plików po lewej stronie i wybierz swój zespół (*Signing & Capabilities* -> *Team*).
   - Kliknij ikony **Play ▶** w lewym górnym rogu.
   - Aplikacja zostanie automatycznie skompilowana i zainstalowana na Twoim iPhonie!

---

## 3. Podpinanie Płatności Stripe (Subskrypcje Pro)

Moduł płatności Stripe jest już w pełni wbudowany w kod aplikacji!

### Krok 3.1: Załóż konto Stripe i pobierz klucze API
1. Wejdź na [https://dashboard.stripe.com/register](https://dashboard.stripe.com/register) i utwórz darmowe konto.
2. Przejdź do **Developers** -> **API keys** ([dashboard.stripe.com/apikeys](https://dashboard.stripe.com/apikeys)).
3. Skopiuj swój **Secret key** (zaczynający się od `sk_test_...` lub `sk_live_...`).

### Krok 3.2: Stwórz produkty i ceny (Plans) w Stripe
1. W panelu Stripe wejdź w **Product catalog** -> **Add Product**.
2. Stwórz produkt **Plan PRO Miesięczny** ($19/miesiąc cyklicznie) oraz **Plan PRO Roczny** ($190/rok cyklicznie).
3. Skopiuj ID Cen (Price ID) zaczynające się od `price_...`.

### Krok 3.3: Uzupełnij plik `.env` na serwerze VPS
Otwórz plik `.env` na serwerze (`nano .env`) i dodaj pobrane wartości:

```env
STRIPE_SECRET_KEY=sk_live_twój_klucz_secret
STRIPE_PRICE_ID_MONTHLY=price_1234567890_monthly
STRIPE_PRICE_ID_YEARLY=price_1234567890_yearly
STRIPE_WEBHOOK_SECRET=whsec_twój_webhook_secret
```

### Krok 3.4: Ustaw Stripe Webhook (Automatyczny upgrade kont po wpłacie)
1. W panelu Stripe przejdź do **Developers** -> **Webhooks** -> **Add endpoint**.
2. Wpisz adres URL swojego serwera: `https://twojadomena.pl/api/v1/stripe/webhook`.
3. Zaznacz zdarzenie: `checkout.session.completed`.
4. Skopiuj **Signing secret** (`whsec_...`) i wklej do pliku `.env` jako `STRIPE_WEBHOOK_SECRET`.
5. Zrestartuj aplikację na serwerze: `pm2 restart ai-content-studio`.

*Uwaga: Dopóki nie uzupełnisz kluczy Stripe w `.env`, aplikacja działa w trybie "Sandbox Auto-Upgrade" do testowania.*

---

### 💡 Podsumowanie architektury
- **Serwer VPS**: Dba o całą logikę backendu, klucze API, płatności Stripe, generowanie treści/grafik oraz bazę danych.
- **Aplikacje Mobilne**: Serwują płynny interfejs mobilny z bezpośrednim połączeniem z Twoim serwerem.
