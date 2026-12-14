---
title: "Come creare un Universal Pin Driver per le board ESP32 Dev"
headline: IoT
translationKey: "universal-pin-driver-esp32"
date: 2025-11-03
description: "Scopri come creare un driver slave universale per i pin delle tue board ESP32 Dev: flasha una volta, esegui qualsiasi cosa"
tags: [driver, iot, esp32]
author:
    name: Matteo Beltrame
    avatar: /trat.jpg
    url: https://tratteo.it
thumbnail: /articles/universal-pin-driver-esp32/esp32_pinout.jpg
github_repo: https://github.com/tratteo/esp32_pin_driver
techstack: [cplusplus]
---

::callout{icon="ri:target-fill" }
Creeremo un driver universale da flashare sulle board `ESP32` per controllarle da input esterni. Questo ci permetterà di "disaccoppiare" la funzionalità di base che vogliamo dalla board dal codice vero e proprio.
::

::note
Useremo [`Platformio`](https://platformio.org/){target=\_blank} su VSCode per creare il driver universale.
::


## Perché ti serve un Universal Pin Driver?
Quando programmi board embedded come l'`ESP32`, il codice deve essere compilato in binario e flashato sulla ROM della board. 

Questo significa che ogni volta che vogliamo modificare la funzionalità, il codice va modificato, ricompilato e flashato di nuovo.

Tecnicamente è possibile creare un sistema che permetta alla board di aggiornare automaticamente il firmware quando è disponibile una nuova versione.

::note
Per creare un sistema del genere serve un server su cui viene pushato il codice compilato. Il firmware sulla board andrebbe poi a cercare una nuova versione e si aggiornerebbe in autonomia.
::

Un sistema del genere è ovviamente complicato da realizzare e, inoltre, non funzionerebbe nelle situazioni in cui non c'è connessione a internet.

In questo tutorial creeremo uno Slave Universal Pin Driver da flashare su tutte le board, che di fatto disaccoppia il firmware dalla funzionalità che ti serve dalla board.

## La logica dell'UPD (Universal Pin Driver)

La logica è questa:
> Creeremo e flasheremo un firmware che accetterà comandi ad alto livello come stringhe (dalla Serial) e li eseguirà, restituendo il risultato.

Tecnicamente useremo comandi nel seguente formato: `operation:mode:pin:value?` dove:
- `operation` identifica il tipo di attività che vogliamo eseguire: $\text{operation}\in[\text{read},\text{write}]$
- `mode` è la modalità che vogliamo usare per eseguire l'operazione: $\text{mode}\in[\text{analog},\text{digital}]$
- `pin` identifica il pin che vogliamo usare
- `value?` in caso di operazione di scrittura, il valore che vogliamo scrivere sul pin: $\text{value}\in[0, 255]$.
    ::note
    In caso di scrittura `digital`, considereremo HIGH ogni volta che il valore è maggiore di 0
    ::

Alcuni esempi sono:
- `write:digital:14:1`: imposta il pin 14 a HIGH
- `write:analog:14:127`: imposta il pin 14 a 127 (metà duty cycle analogico)
- `write:analog:13`: legge il valore analogico del pin 13


## Scrivere il codice dell'UPD

### Installare le dipendenze

Useremo [`Platformio`](https://platformio.org/){target=\_blank} per creare e scrivere il nostro UPD, quindi assicurati di installare l'estensione Platformio per VSCode:
1. Apri VSCode
2. Vai nelle estensioni e digita `Platformio`
3. Installa l'estensione.

Dopo aver installato l'estensione, vedrai l'icona di Platformio nella barra a sinistra.
Clicca l'icona e seleziona `Create New Project`.

::warning
Quando selezioni la board, assicurati di impostarla come `Espressif ESP32 Dev Module` e di impostare il framework su `Arduino`.
:: 

Ora siamo pronti per iniziare a scrivere il codice.

### Gestire i permessi dei pin

Sulla board ESP32 ogni pin ha funzionalità e permessi diversi, cioè alcuni pin possono fare certe operazioni mentre altri no. Dato che i nostri comandi sono "universali", dobbiamo gestire questi casi diversi.

L'immagine seguente mostra il Pinout dei moduli ESP32 Dev:

![ESP32 Pinout](/articles/universal-pin-driver-esp32/esp32_pinout.jpg){:zoom="false"}

Esistono diverse versioni dei moduli Dev, assicurati di fare sempre riferimento al datasheet del tuo fornitore per il pinout corretto. 
Dai un'occhiata alla [documentazione ufficiale di Espressif](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/index.html){target=\_blank}.
::tip
Di solito le board hanno le sigle dei pin stampate direttamente vicino ai pin.
::


Svilupperemo una mappatura dei pin molto semplice che ci permetterà di capire in fretta se un comando in arrivo può essere eseguito o meno. 

Per rendere tutto più chiaro, creiamo un file che contiene alcune costanti:

```cpp [include/defines.h]
#define OP_READ "read"
#define OP_WRITE "write"
#define OP_MODE_DIGITAL "digital"
#define OP_MODE_ANALOG "analog"
```

Ora possiamo creare un file al seguente percorso `include/esp32_gpio_mapping.h` con il seguente contenuto:

::code-collapse
```cpp [include/esp32_gpio_mapping.h]
#include <Arduino.h>
#include <map>
#include <vector>
#include "../include/defines.h"
enum class PinEntitlement { adc, dac, touch, i2c, spi, uart, pwm, rtc};
const std::vector<int> safePins = {4, 13, 14, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33, 34, 35, 36, 39};

std::map<PinEntitlement, const std::vector<int>> pinMappings = {
    {PinEntitlement::adc, {4, 13, 14, 25, 26, 27, 32, 33, 34, 35, 36, 39}},
    {PinEntitlement::dac, {25, 26}},
    {PinEntitlement::touch, {4, 13, 14, 25, 26, 27, 32, 33}},
    {PinEntitlement::i2c, {21, 22}},
    {PinEntitlement::spi, {13, 14, 18, 19, 23}},
    {PinEntitlement::uart, {16, 17}},
    {PinEntitlement::pwm, {4, 13, 14, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33}},
    {PinEntitlement::rtc, {4, 13, 14, 25, 26, 27, 32, 33, 34, 35, 36, 39}},
};

bool esp32GpioSafe(int pin, String operation)
{
    auto it = std::find(safePins.begin(), safePins.end(), pin);
    if (it == safePins.end())
        return false;
    if (operation == OP_WRITE)
    {
        return pin < 34;
    }
    return true;
}

bool esp32GpioEntitled(PinEntitlement function, int pin)
{
    auto vec = pinMappings[function];
    return std::find(vec.begin(), vec.end(), pin) != vec.end();
}
```
::

Questo file contiene il codice che useremo per controllare i permessi dei pin. La funzione `esp32GpioEntitled` ci permette di vedere se un certo pin ha il permesso specificato, mentre il metodo `esp32GpioSafe` rileva se il pin è effettivamente disponibile.

::warning
In generale è buona abitudine dividere la dichiarazione e l'implementazione delle funzioni nei file header `.h` e nei file sorgente `.cpp` per ottimizzare i tempi di compilazione e linking. In progetti molto piccoli come questo però va bene condensare dichiarazioni e implementazioni in un unico file per tenere basso il numero di file. 
:: 


### Fare il parsing dei comandi
Ora creeremo il file che useremo per fare il parsing ed eseguire i comandi.

Crea un nuovo file al seguente percorso: `include/command.h` con il seguente contenuto. Il codice sembra piuttosto lungo, ma in realtà stiamo solo creando due funzioni:
- `bool parseCommand(String input, Command &cmd)`: prova a fare il parsing e a popolare una struct `Command` (considerando anche i permessi dei pin) e restituisce se il comando è valido o meno.
- `String executeCommand(Command &cmd)`: esegue un comando e, se presente, restituisce il risultato dell'esecuzione.

::code-collapse
```cpp [include/command.h]
#include <Arduino.h>
#include "../include/esp32_gpio_mapping.h"
#include "../include/defines.h"

struct Command
{
    String operation;
    String mode;
    int pin;
    int value;
};

int clamp(int value, int min, int max)
{
    if (value < min)
    {
        return min;
    }
    else if (value > max)
    {
        return max;
    }
    else
    {
        return value;
    }
}

String executeCommand(Command &cmd)
{
    if (cmd.operation == OP_READ)
    {
        pinMode(cmd.pin, INPUT);
        int value;
        if (cmd.mode == OP_MODE_DIGITAL)
        {
            value = digitalRead(cmd.pin);
        }
        else if (cmd.mode == OP_MODE_ANALOG)
        {
            value = analogRead(cmd.pin);
        }
        return ("read:" + String(cmd.pin) + ":" + String(value));
    }
    else if (cmd.operation == OP_WRITE)
    {
        pinMode(cmd.pin, OUTPUT);
        if (cmd.mode == OP_MODE_DIGITAL)
        {
            cmd.value = cmd.value > 0 ? HIGH : LOW;
            digitalWrite(cmd.pin, cmd.value > 0 ? HIGH : LOW);
        }
        else if (cmd.mode == OP_MODE_ANALOG)
        {
            analogWrite(cmd.pin, cmd.value);
        }
        return ("write:" + String(cmd.pin) + ":" + String(cmd.value));
    }
    return "error:unrecognized command";
}

bool parseCommand(String input, Command &cmd)
{
    int firstColon = input.indexOf(':');
    int secondColon = input.indexOf(':', firstColon + 1);

    if (firstColon == -1 || secondColon == -1)
    {
        return false;
    }

    cmd.operation = input.substring(0, firstColon);
    cmd.mode = input.substring(firstColon + 1, secondColon);

    if ((cmd.operation != OP_READ && cmd.operation != OP_WRITE) || (cmd.mode != OP_MODE_DIGITAL && cmd.mode != OP_MODE_ANALOG))
    {
        return false;
    }

    String pinStr = input.substring(secondColon + 1);
    cmd.pin = pinStr.toInt();
    if (!esp32GpioSafe(cmd.pin, cmd.operation))
    {
        return false;
    }
    if (cmd.operation == OP_WRITE)
    {
        int valueIndex = pinStr.indexOf(':');
        if (valueIndex == -1)
        {
            return false;
        }
        cmd.pin = pinStr.substring(0, valueIndex).toInt();
        cmd.value = clamp(pinStr.substring(valueIndex + 1).toInt(), 0, 255);
    }

    if (cmd.operation == OP_WRITE && cmd.mode == OP_MODE_ANALOG && !esp32GpioEntitled(PinEntitlement::dac, cmd.pin))
    {
        return false;
    }

    if (cmd.operation == OP_READ && cmd.mode == OP_MODE_ANALOG && !esp32GpioEntitled(PinEntitlement::adc, cmd.pin))
    {
        return false;
    }

    return true;
}
```
::

### Scrivere il nostro main loop

Ora l'ultima cosa da scrivere è il nostro file principale. Dato che abbiamo racchiuso tutta la funzionalità nel file `include/command.h`, il nostro main sarà molto semplice:

```cpp [src/main.cpp]
#include <Arduino.h>
#include "../include/command.h"

void setup()
{
  Serial.begin(115200);
}

void loop()
{
  if (Serial.available())
  {
    String input = Serial.readStringUntil('\n');
    input.trim();
    input.toLowerCase();

    Command cmd;
    if (!parseCommand(input, cmd))
    {
      Serial.println("error:bad format");
    }
    else
    {
      String msg = executeCommand(cmd);
      Serial.println(msg);
    }
  }
}
```

Riceviamo semplicemente il comando, proviamo a fare il parsing e lo eseguiamo, restituendo il valore di esecuzione in caso di successo. Tutto qui.

## Testare il pin driver

Ora vogliamo poter testare la nostra soluzione e vedere se la board esegue davvero i comandi. Per farlo creeremo uno script [Python](https://www.python.org/){target=\_blank} estremamente semplice che accetterà comandi dal nostro terminale e li invierà alla porta seriale COM.

Crea il seguente file alla radice del progetto:

```py [serial_test.py]
import serial

ser = serial.Serial("COM4", 115200)

while True:
    try:
        user_input = input("> ")
        ser.write(user_input.encode())
        ser.write(b"\n")
        print(f"sent to esp_32: {user_input}")
        serial_response = ser.readline().decode().strip()
        print(f"received from esp_32: {serial_response}")
    except:
        exit(0)
```
::note
Ricordati di cambiare la porta COM con quella corretta nel caso la tua board compaia su un'altra.
:: 
Molto semplice, molto efficace.

## Conclusioni

L'Universal Slave Pin Driver ci permette di disaccoppiare il più possibile l'attività che la board deve svolgere dal firmware che abbiamo flashato.

Ricorda che questo pin driver, per quanto efficace, resta comunque limitato.

Abbiamo creato una soluzione astratta che ci permette di usare lo stesso firmware per applicazioni diverse. Questo però significa che la nostra soluzione non sarà adatta ad applicazioni specifiche con requisiti rigidi e personalizzati.
::tip
Usa l'**Universal Pin Driver** per le applicazioni in cui l'ESP32 opera effettivamente come slave, limitandosi a leggere e scrivere pin.
::

-----

::card-group
::card{icon="mdi:github" title="Free Nuxt 4 template" to="https://github.com/tratteo/nuxt_template" target="_blank" }
Una dashboard con layout a più colonne.
::

::card{icon="logos:youtube-icon" title="YouTube Tutorials" to="https://www.youtube.com/@matteo-beltrame" target="_blank" color="error" variant="solid"}
Pubblico cose interessanti e tutorial sul mio canale YouTube!
::

::
