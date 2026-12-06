# SongsApp

Este proyecto fue programado y pensado por los estudiantes de ingenieria en desarrollo de software, del grupo 5P

Ingenieros:
Giordanna Maria Goretti Garcia Bojorquez 24310148
Raymundo Gael Gámez Pérez  24310152
Maximiliano Franco Rodriguez 24310119

## Despliegue local con Docker

Para desplegar la aplicación es necesario tener docker instalado, y seguir los siguientes pasos:

1. Copiar el repositorio  a tu carpeta local.
2. Para instalar las dependencias, en la raiz del proyecto ejecuta npm install
3. Ejecutar el comando docker compose up -d --build para levantar el contenedor docker

## Despliegue con kubernetes

## Descripcion del proyecto
1. Con el repositorio ya clonado en tu carpeta local ejecutar el siguiente comando
kubectl --context docker-desktop get nodes, verificando que el nodo diga READY
2. Crear el namespace y Secret MongoDB
con los siguientes comandos:

    kubectl --context docker-desktop create namespace songsapp
    
    $usuario = "songsadmin"
    $contrasena = [guid]::NewGuid().ToString("N")
    $baseDatos = "songsapp"
    $uri = "mongodb://${usuario}:${contrasena}@mongodb:27017/${baseDatos}?authSource=admin"
    
    kubectl --context docker-desktop -n songsapp create secret generic mongodb-credentials `
      --from-literal="usuario=$usuario" `
      --from-literal="contrasena=$contrasena" `
      --from-literal="uri=$uri"
3.Desplegar la aplicación con el siguiente comando, revisar que mongodb,rest,graphql estén en 1:1
    kubectl --context docker-desktop apply -f kubernetes.yaml
    kubectl --context docker-desktop -n songsapp get pods -w
   
4.Probar en postman con consultas, ejecutando en consolas diferentes de PowerShell los siguientes comandos:
    kubectl --context docker-desktop -n songsapp port-forward svc/rest 3001:3000
    
    kubectl --context docker-desktop -n songsapp port-forward svc/graphql 5001:5000
   
SongsApp es una aplicación web de música que permite a los usuarios explorar canciones organizadas por género, reproducirlas y administrar sus listas de favoritos. La plataforma ofrece funciones de registro, inicio de sesión y personalización del perfil de usuario, brindando una experiencia musical personalizada.

##  Descripción de la base de datos

El proyecto utiliza **MongoDB** como sistema de gestión de bases de datos NoSQL para almacenar y administrar la información 
de los usuarios, las canciones disponibles y las listas de favoritos.

La base de datos está organizada en cinco colecciones principales, cada una encargada de almacenar información específica de la aplicación.

### Colecciones

#### Usuario

Almacena la información de los usuarios registrados en la plataforma, incluyendo sus datos personales y de perfil.

**Campos:**
- id: Identificador del usuario.
- nombre: Nombre completo del usuario.
- apodo: Nombre que se muestra en la plataforma.
- correo: Correo electrónico del usuario.
- contraseña: Contraseña de acceso.
- genero: Género indicado por el usuario.
- foto_perfil: Imagen de perfil del usuario.

#### Cancion

Contiene la información de las canciones disponibles en la plataforma, incluyendo sus datos descriptivos y la ubicación de sus archivos multimedia.

**Campos:**
- id: Identificador de la canción.
- nombre: Nombre de la canción.
- autor: Autor o artista de la canción.
- portada: Imagen de portada.
- archivo_audio: Ubicación del archivo de audio.
- genero_id: Identificador del género musical al que pertenece.

#### Genero

Almacena los géneros musicales utilizados para clasificar y organizar las canciones dentro de la plataforma.

**Campos:**
- id: Identificador del género.
- nombre: Nombre del género musical.

#### ListaFavoritos

Representa la lista de canciones favoritas de cada usuario. Permite identificar al propietario de la lista y almacenar su imagen de portada.

**Campos:**
- id: Identificador de la lista.
- usuario_id: Identificador del usuario propietario.
- portada: Imagen de portada de la lista.

#### Favorito

Relaciona las canciones con una lista de favoritos y permite conservar el orden en el que aparecen dentro de ella.

**Campos:**
- id: Identificador del registro favorito.
- lista_id: Identificador de la lista de favoritos.
- cancion_id: Identificador de la canción.
- posicion: Posición de la canción dentro de la lista.

Ya subi mi documento de kubernetes a github. Y hice una prueba de api a web creando una categoria y consultandola.
