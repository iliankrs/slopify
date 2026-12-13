import os
import pygame
import sys

GREEN = "\033[92m"
RESET = "\033[0m"

def play_music(folder, song_name):
    file_path = os.path.join(folder, song_name)

    if not os.path.exists(file_path):
        print(f"{GREEN}Datei nicht gefunden.{RESET}")
        return
    
    try:
        pygame.mixer.music.load(file_path)
        pygame.mixer.music.play()
        print(f"{GREEN}\n--- Spielt jetzt: {song_name} ---{RESET}")
    except pygame.error as e:
        print(f"{GREEN}Fehler beim Laden der Datei: {e}{RESET}")
        return

    print(f"{GREEN}Befehle: P = Pause, R = Weiter, S = Stop, Q = Zurück zur Auswahl{RESET}")

    while True:
        command = input(f"{GREEN}Musik-Steuerung > {RESET}").strip().upper()

        if command == 'P':
            pygame.mixer.music.pause()
            print(f"{GREEN}Pausiert.{RESET}")
        elif command == 'R':
            pygame.mixer.music.unpause()
            print(f"{GREEN}Wiedergabe fortgesetzt.{RESET}")
        elif command == 'S':
            pygame.mixer.music.stop()
            print(f"{GREEN}Gestoppt.{RESET}")
            break
        elif command == 'Q':
            pygame.mixer.music.stop()
            print(f"{GREEN}Zurück zum Hauptmenü...{RESET}")
            break
        else:
            print(f"{GREEN}Ungültiger Befehl. Bitte P, R, S oder Q eingeben.{RESET}")

def main():
    try:
        pygame.init()
        pygame.mixer.init()  
    except pygame.error as e: 
        print(f"{GREEN}Pygame Mixer konnte nicht initialisiert werden: {e}{RESET}")   
        return
    
    folder = "music"
 
    if not os.path.isdir(folder):
        print(f"{GREEN}Ordner '{folder}' wurde nicht gefunden. Bitte erstelle ihn.{RESET}")
        return

    mp3_files = [file for file in os.listdir(folder) if file.endswith(".mp3")]

    if not mp3_files:
        print(f"{GREEN}Keine .mp3-Dateien im Ordner '{folder}' gefunden.{RESET}")
        return
    
    while True: 
        print(f"{GREEN}\n===================={RESET}")
        print(f"{GREEN}      SLOPIFY       {RESET}")
        print(f"{GREEN}===================={RESET}")
        print(f"{GREEN}Verfügbare Songs:{RESET}")

        for index, song in enumerate(mp3_files, start=1):
            print(f"{GREEN}{index}. {song}{RESET}")
        print(f"{GREEN}===================={RESET}")
            
        choice_input = input(f"{GREEN}Wähle eine Song-Nummer (oder 'Q' zum Beenden): {RESET}").strip()
        
        if choice_input.upper() == 'Q':
            print(f"{GREEN}Ciao!{RESET}")
            pygame.quit()
            sys.exit()
            
        if not choice_input.isdigit():
            print(f"{GREEN}Bitte gib eine gültige Zahl ein.{RESET}")
            continue

        choice = int(choice_input) - 1

        if 0 <= choice < len(mp3_files):
            play_music(folder, mp3_files[choice])
        else:
            print(f"{GREEN}Song Nummer existiert nicht{RESET}")

if __name__ == "__main__":
     main()
