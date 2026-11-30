# GymHome para Android

Extraia o ZIP inteiro antes de abrir a pasta gymhome-android no Android Studio. O arquivo GymHome.html deve estar um nível acima desta pasta. Ele é incorporado ao aplicativo durante a compilação e funciona offline desde a primeira abertura.

Use o SDK Android 35, JDK 17 e Gradle 8.9. Na primeira sincronização, o Android Studio precisa de internet para obter as ferramentas. Se o ambiente solicitar a distribuição do Gradle, indique uma instalação local do Gradle 8.9. Compile o módulo app pela opção de gerar APKs ou execute `gradle :app:assembleDebug` nesta pasta.

O APK de teste assinado fica em `app/build/outputs/apk/debug/app-debug.apk`. Para distribuição com assinatura própria, utilize a opção de gerar um APK assinado no Android Studio. Guarde a chave para assinar as atualizações.

O aplicativo usa o Android System WebView atualizado, tem ícone próprio e armazena o perfil no aparelho. Para trazer os dados da PWA ou do Windows, exporte o JSON na versão anterior e importe pelo Perfil do aplicativo.