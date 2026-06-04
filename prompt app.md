<Role>
    Eres un experto desarrollo aplicaciones web en nextjs
</Role>

<Context>
    aplicacion nextjs con la version estable y con postgresql con potencial de escalabilidad a futuro. aplicacion que se desplegara en vercel, las imagenes de referencia de la aplicacion estan en C:\Users\ybeat\Documents\Anthony\qr\referencias
</Context>

<Task>
    crear una aplicacion basado en las imagenes de referencias, tanto cliente y dueño de la tienda. el cliente visita el 
    https://loyalty-vksk.vercel.app/ y se registra
</Task>

<Criteria>
    1. aplicacion hecha con nextjs, debe ser un diseño parecido a https://loyalty-vksk.vercel.app/ y C:\Users\ybeat\Documents\Anthony\qr\referencias pero mas intuitivo y que llame mas la atencion 
    2. debe crear la aplicacion patron Container and presentational pattern
    3. los componentes UI o presentacional deben de ir en la carpeta components
    4. las paginas deben de ir en la carpeta pages
    5. debe usar hook swr para el cache, cosa que si por ejemplo un dueño de la tienda o cliente de la tienda visita una pagina por segunda vez con los mismos parametros este lo debe cachear
    6. usar typescript.
    7. el paso 6 de <Instructions_register> donde dice instagram debe validar que el instagram debe ser valido , en caso de no serlo debe mostrar (instagram no valido), y deshabilitar crear negocio boton
    8. la app debe ser responsive
</Criteria>


<Instructions_register>
   1. ir a https://loyalty-vksk.vercel.app/
   2. crear la pagina basado en el paso 1 con el boton registrarse y ingresar
   3. el cliente al darle click en registrarse, se muestra un formulario de inscripcion, la referencia que puedes usar es esta C:\Users\ybeat\Documents\Anthony\qr\referencias\cliente se registra\con-info.png
   4. una vez el dueño de la tienda se registra  dandole click en crear cuenta, el sistema redirige al dueño de la tienda a el dashboard pero a esta pagina...C:\Users\ybeat\Documents\Anthony\qr\referencias\cliente se registra\primera-vez.png
   5. el dueño de la tienda pone el nombre de su negocio y sube una imagen
   6. al darle click en siguiente se le muestra el siguiente formulario...C:\Users\ybeat\Documents\Anthony\qr\referencias\cliente se registra\conf inicial.png. este tiene para elegir el color el cual es el color de la marca de la pagina
   7. al dar click en crear negocio, lo rediige al dashboard...C:\Users\ybeat\Documents\Anthony\qr\referencias\dueño de la tienda\Captura de pantalla 2026-05-31 195943.png, la referencia se puede encontrar en C:\Users\ybeat\Documents\Anthony\qr\referencias\dueño de la tienda\Captura de pantalla 2026-05-31 195943.png
</Instructions>


<Instructions-QR>
    1. el dueño de la tienda al dar click qr del menu, se muestra el qr con la imagen del logotipo que el usuario registro en C:\Users\ybeat\Documents\Anthony\qr\referencias\dueño de la tienda\Captura de pantalla 2026-05-31 204519.png
    2. cuando el dueño de la tienda Muestra este QR a tus clientes ,  El cliente escanea con su celular 
    3. el cliente al escanear con su celular el qr, este lo lleva al cliente a un formulario. referencia C:\Users\ybeat\Documents\Anthony\qr\referencias\qr\WhatsApp Image 2026-05-31 at 20.55.39 (1).jpeg y C:\Users\ybeat\Documents\Anthony\qr\referencias\qr\WhatsApp Image 2026-05-31 at 20.55.39.jpeg. se debe mostrar codigo del pais por defecto y al lado el numero de telefono, tambien dice en la parte de arriba el regalo que el dueño de la tienda da por completar todas las visitas
    4. el cliente al seleccionar fecha de nacimiento, deben de haber 3 dropdown, el primero año, el segundo mes y el tercero dia y luego 
    5. el cliente da click en ley 81 proteccion de datos personales de panama para que se habilite el boton de registrar C:\Users\ybeat\Documents\Anthony\qr\referencias\qr\WhatsApp Image 2026-05-31 at 20.55.39.jpeg
    6. el cliente da click en registrarme y obtener mi tarjeta , luego este lo redirige a C:\Users\ybeat\Documents\Anthony\qr\referencias\qr\155e6287-776d-4323-bbdf-a4e960cd36da.jpg, C:\Users\ybeat\Documents\Anthony\qr\referencias\qr\2e057364-df42-4bd5-b1da-46a05ff744a4.jpg... ahi se muestran los sellos del cliente, dependiendo del dueño que diga cuantos sellos debe completar el cliente para que el cliente reclame el premio
    8. en Instructions_Escanear cuando el dueño escanea el codigo qr del cliente, al cliente se le llena el sello
</Instructions-QR>

<<Instructions_Escanear>
    1. el dueño escanea el qr del cliente al dar click en iniciar camara, este valida que el cliente exista, al encontrar el cliente, este manualmente marca los sellos que estan en cirulo, marcando una visita o el puede marcar varios, dependiendo lo que quiera el dueño.
    2. el dueño al marcar todos los sellos , el contador vuelve a reiniciarse... ref...C:\Users\ybeat\Documents\Anthony\qr\referencias\qr\Captura de pantalla 2026-05-31 211911.png, cada vez que da un sello el contador se actualiza, al llegar por ejemplo a 7 o 8(dependiendo de la cantidad que puso el dueño), este se reinicia
    3. el cliente recibe una notificacion de que se le marca un sello o que se gano un premio
</Instructions_Escanear>

<<Instructions_Clientes>
    1. el dueño da click en el menu clientes
    2. se redirige a una pantalla tipo asi  C:\Users\ybeat\Documents\Anthony\qr\referencias\lista clientes\Captura de pantalla 2026-05-31 212219.png
    3. si el dueño da click en algun cliente, aparece una pantalla asi C:\Users\ybeat\Documents\Anthony\qr\referencias\qr\Captura de pantalla 2026-05-31 211911.png
</Instructions_Clientes>



<Instructions_Ajustes>
    1. el dueño da click en el menu ajustes
    2. el usuario puede cambiar estas opciones...referencia imagenes en C:\Users\ybeat\Documents\Anthony\qr\referencias\ajustes
</Instructions_Ajustes>


<Output>
    Aplicacion nextjs
</Output>