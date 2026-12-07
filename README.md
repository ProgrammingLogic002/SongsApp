# SongsApp

Este proyecto fue programado y pensado por los estudiantes de ingenieria en desarrollo de software, del grupo 5P

Ingenieros:
Giordanna Maria Goretti Garcia Bojorquez 24310148
Raymundo Gael Gámez Pérez  24310152
Maximiliano Franco Rodriguez 24310119

## Descripcion del proyecto

SongsApp es una aplicación web de música que permite a los usuarios explorar canciones organizadas por género, reproducirlas y administrar sus listas de favoritos. La plataforma ofrece funciones de registro, inicio de sesión y personalización del perfil de usuario, brindando una experiencia musical personalizada.

##  Descripción de la base de datos

El proyecto utiliza **MongoDB** como sistema de gestión de bases de datos NoSQL para almacenar y administrar la información 
de los usuarios, las canciones disponibles y las listas de favoritos.

La base de datos está organizada en cinco colecciones principales, cada una encargada de almacenar información específica de la aplicación.

## Despliegue local con Docker

Para desplegar la aplicación es necesario tener docker instalado, y seguir los siguientes pasos:

1. Copiar el repositorio  a tu carpeta local.
2. Para instalar las dependencias, en la raiz del proyecto ejecuta npm install
3. Ejecutar el comando docker compose up -d --build para levantar el contenedor docker

## Despliegue con kubernetes

1. Una vez clonado el repositorio en consola se deben imprimir los siguientes comandos, para crear el namespace y secret de MongoDB
    kubectl --context docker-desktop create namespace songsapp
    
    $usuario = "songsadmin"
    $contrasena = [guid]::NewGuid().ToString("N")
    $baseDatos = "songsapp_db"
    $uri = "mongodb://${usuario}:${contrasena}@mongodb:27017/${baseDatos}?authSource=admin"
    
    kubectl --context docker-desktop -n songsapp create secret generic mongodb-credentials `
      --from-literal="usuario=$usuario" `
      --from-literal="contrasena=$contrasena" `
      --from-literal="uri=$uri"
2. Desplegar la aplicacion
    kubectl --context docker-desktop apply -f kubernetes.yaml
    kubectl --context docker-desktop -n songsapp get pods -w
   
3. Abrir los puertos para realizar pruebas
   kubectl --context docker-desktop -n songsapp port-forward svc/rest 3001:3000
   kubectl --context docker-desktop -n songsapp port-forward svc/graphql 5001:5000

## Pruebas en POSTMAN

REST en docker utiliza la URL http://localhost:3000/api/ruta

En seguida se enlistan las consultas REST.

Usuario y autenticacion

POST http://localhost:3001/api/usuarios — Registrar un usuario. Envía nombre, apodo, correo, contrasena y genero.
POST http://localhost:3001/api/usuarios/login — Iniciar sesión. Envía correo y contrasena. La respuesta incluye usuario.id y usuario.token.
GET http://localhost:3001/api/usuarios/me — Consultar el perfil de la sesión actual.
PUT http://localhost:3001/api/usuarios/:id — Actualizar el perfil. Envía nombre y apodo.
PATCH http://localhost:3001/api/usuarios/:id/foto — Cambiar la foto de perfil. En Body → form-data, agrega el campo foto de tipo File.
PATCH http://localhost:3001/api/usuarios/:id/correo — Cambiar el correo. Envía nuevoCorreo.
PATCH http://localhost:3001/api/usuarios/:id/contrasena — Cambiar la contraseña. Envía contrasenaActual y nuevaContrasena.
DELETE http://localhost:3001/api/usuarios/:id — Eliminar la cuenta.
POST http://localhost:3001/api/usuarios/logout — Cerrar sesión.

Generos
GET http://localhost:3001/api/generos — Listar géneros. En un despliegue nuevo, prueba esta petición primero para verificar los datos precargados.
POST http://localhost:3001/api/generos — Crear un género.

Canciones
GET http://localhost:3001/api/canciones — Listar canciones.
GET http://localhost:3001/api/canciones/genero — Listar canciones agrupadas por género.
GET http://localhost:3001/api/canciones/:id — Consultar una canción por su ID.
GET http://localhost:3001/api/canciones/:id/audio — Obtener la ruta del audio de una canción.
POST http://localhost:3001/api/canciones — Crear una canción.

Favoritos
GET http://localhost:3001/api/favoritos — Consultar la lista de favoritos.
POST http://localhost:3001/api/favoritos — Agregar una canción. Envía {"cancionId":"ID_DE_LA_CANCION"}.
PUT http://localhost:3001/api/favoritos/orden — Reordenar la lista. Envía {"nuevoOrden":["ID_FAVORITO_1","ID_FAVORITO_2"]} con todos los IDs de los registros de favoritos en el orden deseado.
PUT http://localhost:3001/api/favoritos/portada — Cambiar la portada. Envía {"rutaImagen":"/uploads/portada.jpg"}.
GET http://localhost:3001/api/favoritos/reproducir — Obtener las rutas de audio en el orden de la lista.
DELETE http://localhost:3001/api/favoritos/:cancionId — Quitar una canción usando el ID de la canción.

GraphQL en docker compone las rutas con  http://localhost:5000/graphql ingresando el URL en postman, obtendrás las consultas inmediatamente.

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

# Conclusiones del equipo:

Giordanna Garcia:
Para desarrollar SongsApp con REST y GraphQL, dedicamos tiempo a organizar la estructura del proyecto y a probar las peticiones en Postman. Al comparar ambas APIs, vimos que en REST usamos distintas rutas y métodos HTTP según la operación, mientras que en GraphQL podemos elegir qué campos recibir en cada consulta. Esa flexibilidad nos resultó práctica al momento de hacer las pruebas. Docker Compose nos ayudó a levantar ambas APIs y MongoDB de forma local, y Kubernetes nos permitió desplegar los tres componentes a partir de las imágenes publicadas. Con esta práctica aprendimos a comparar dos formas de construir una API y a preparar el proyecto para que otra persona pueda ejecutarlo y probarlo.

Gael Gamez:
En este proyecto aprendi bastante sobre los temas del parcial ya que pudimos probarlos en la practica y experimentar directamente con ellos. Al principio desconocia completamente estas cosas y se veian complicadas y pesadas desde afuera pero ya haciendolo me siento con mas confianza para seguir usando e implementando graphql docker y kubernetes y se nota bien util y hasta accesible cuando un proyecto lo requiere. Aunque levantar el backend de una app de musica con REST y GraphQL funcionando a la par cada uno en su contenedor y conectandose al mismo tiempo con MongoDB en otro contenedor tuvo sus complicaciones para que todo quedara bien conectado, ademas de subir el manifiesto de kubernetes a github y probar creando y consultando una categoria, hizo que con esto entienda mejor como se desarrollan los proyectos y como se conectan las piezas en la arquitectura.

Maximiliano Franco:

