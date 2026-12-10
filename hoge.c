#include <stdio.h>

int main() {
    int click_count = 0;
    int target_clicks = 100000;
    char input;

    printf("クリックし続けるんだ\n");

    while (click_count < target_clicks) {
        printf("クリック %d /100000回目 (Enter キーを押してください): ", click_count + 1);
        input = getchar(); 
        if (input == '\n') {
            click_count++;
        }
    }
    printf("ゲームクリア！！\n");
    return 0;
}
