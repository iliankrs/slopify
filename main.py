import os
import pygame

def play_music(folder, song_name):
     
    file_path = os.path.join(folder, song_name)

    if not os.path.exists(file_path):
        print("file not found")
        return
    
    pygame.mixer.music.load(file_path)
    pygame.mixer.music.play()

    print(f"Now playing: {song_name}")
    print("Commands: P=Pause, R=Resume, S=Stop, Q=Quit")

    while True:
            command = input(" > ").upper()

            if command == 'P':
                pygame.mixer.music.pause()
                print("Paused")
            elif command == 'R':
                pygame.mixer.music.unpause()
                print("Resumed")
            elif command == 'S':
                pygame.mixer.music.stop()
                print("Stopped")
                break
                return 
            else:
                print("Invalid command. Please enter P, R, S, or Q.")

def main():
    try:

        pygame.mixer.init()  
    except pygame.error as e: 
        print("failed", e)   
        return
    

    folder ="music"
 
    if not os.path.isdir(folder):
      print("folder not found")
    return
    mp3_files = [file for file in os.listdir(folder) if file.endswith(".mp3")]

    if not mp3_files:
        print("no .mp3 found")
        return
    
    while True: 
        print ("slopify")
        print("songlist")

        for index,song  in enumerate (mp3_files, start=1):
            print(f"{index}. {song}")
            
            choice_input = input("Enter the number of the song you want to play (or 'Q' to quit): ")
            if choice_input.upper() == 'Q':
                print("servus")
                break
            if not choice_input.isdigit():
                print("enter a valid number")
                continue

            choice=int(choice_input) -1

            if 0 <= choice < len(mp3_files):
                play_music(folder, mp3_files[choice])
            else:
                print("enter a valid number")
                continue


    if __name__ == "__main__":
        main()