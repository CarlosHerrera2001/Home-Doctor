# Home Doctor · Doctor en casa

Plataforma de telemedicina con React, Vite, Firebase Authentication, Firestore y Cloudinary.
Responsable: Roberto Carlos Herrera Coca.

## Organización MVC

```
src/
├── Model/          Datos, reglas de negocio, Firebase, Cloudinary y documentos PDF/Excel
│   ├── datos/      Catálogo inicial de carreras y especialidades
│   └── herramientas/  Carga del catálogo y actualización de agenda
├── Controller/     Estado, autenticación, navegación y controladores
│   └── main.jsx    Entrada de la aplicación
└── View/           Pantallas, componentes y layouts
    └── css/        Todos los estilos y recursos visuales actuales
        ├── globales/
        └── imagenes/
            ├── landing/
            ├── marca/
            └── mascota/
```

Los archivos CSS de cada módulo también están en `View/css`, ordenados por sección.
`tests/` contiene las pruebas vigentes. Los archivos de configuración de Node, Vite y Firebase
permanecen en la raíz porque los utilizan sus herramientas. `node_modules/` contiene las
dependencias y `dist/` la compilación; no se editan y están ocultos en el explorador de VS Code.

## Ejecutar

```cmd
npm install
npm run dev
```

La configuración de las cuentas está en `.env.local`; `.env.example` sirve de referencia.
No compartas claves privadas de Cloudinary ni credenciales de cuentas de servicio.

## Verificar y compilar

```cmd
npm test
npm run lint
npm run build
npm run test:reglas
```

Las pruebas de reglas usan Firebase CLI y un emulador local con Java; no escriben en producción.
Los PDF, Excel y pantallas usan el logo actual de Home Doctor. La mascota animada se mantiene.

## Firebase

El nombre visible es Home Doctor. El ID técnico permanece `escuadron-mapache`.
Para publicar las reglas desde esta carpeta:

```cmd
firebase login:use papasote2001herrera@gmail.com
firebase deploy --only firestore:rules --project escuadron-mapache
```

El catálogo y la actualización de agenda solo escriben cuando se añade `-- --aplicar`:

```cmd
npm run firebase:datos
npm run firebase:agenda
```

Estos comandos muestran una vista previa. Si necesitas aplicarlos, utiliza
`npm run firebase:datos -- --aplicar` o `npm run firebase:agenda -- --aplicar`.
Piden las credenciales del superadministrador de la aplicación. La agenda conserva los pagos
existentes y detecta conflictos de horario antes de actualizar.

Para publicar la web, primero ejecuta `npm run build` y luego
`firebase deploy --only hosting --project escuadron-mapache`.
Las fotos, portadas, comprobantes y adjuntos usan Cloudinary; las fotos clínicas se cifran antes
 de subirse. No se utilizan las reglas antiguas de Firebase Storage.

## Recursos visuales vigentes

- Logo de Home Doctor: imagen proporcionada por el usuario y adaptada con image_gen a tonos rojos.
- Mascota: mapache médico preparado con image_gen a partir de la referencia del usuario;
  animación SVG/CSS que respeta la preferencia de movimiento reducido.
- `consulta-fotografia.jpg`: Kaboompics / Pexels,
  https://www.pexels.com/photo/a-female-doctor-having-a-video-call-7195430/
- `profesional-retrato.jpg`: Gustavo Fring / Pexels,
  https://www.pexels.com/photo/portrait-of-smiling-doctor-7446991/
- `profesional-consulta.jpg`: Pavel Danilyuk / Pexels,
  https://www.pexels.com/photo/portrait-of-a-doctor-5996692/
- Licencia de las fotografías: https://www.pexels.com/license/

Las fotografías de portada son ilustrativas; no representan a los profesionales registrados.

## Laboratorios y meses gratuitos

- Registro independiente: `/registro/laboratorio`. La foto principal y los análisis con precios
  son obligatorios; la galería y las redes sociales son opcionales.
- Laboratorios visibles en los portales de paciente, doctor y administrador.
- Membresías iniciales: mensual Bs 100; semestral Bs 500 y anual Bs 1000.
  Semestral y anual tienen un descuento de 16,67 % respecto a las mensualidades acumuladas.
- El superadministrador cambia las tarifas en Laboratorios → Pagos y habilitaciones.
- El administrador aprueba el comprobante para publicar el laboratorio. Los pacientes no pagan
  una consulta para solicitar información por mensajes o llamada de voz.
- Pacientes: el chat separa Doctores y Laboratorios. Las consultas médicas conservan sus reglas de pago.
- Menú admin → Meses gratis: permite ampliar la membresía de doctores aprobados y laboratorios;
  cada beneficio conserva un registro de autor, destinatario, meses, motivo y vencimiento.
- Redes sociales: registro y configuración del doctor, y perfil editable del laboratorio.

### Google Maps

La integración usa Maps Embed API. La dirección se muestra aunque falte la API key y se puede abrir
Google Maps externamente. Para activar el mapa dentro de la página:

1. En el proyecto de Google Cloud, habilitar Maps Embed API.
2. Crear una clave API y restringirla a esa API y a los dominios de la plataforma.
3. Añadir `VITE_GOOGLE_MAPS_API_KEY=tu_clave` a `.env.local`.
4. Reiniciar `npm run dev`; para publicar, volver a ejecutar `npm run build`.

Las reglas deben publicarse antes de registrar laboratorios o usar los meses gratuitos.
Pruebas adicionales: `node tests/interfaz-laboratorios.mjs`.

### Búsqueda por análisis, cercanía y calificaciones

El directorio tiene dos combobox con escritura: elegir un laboratorio abre su ficha y elegir un
análisis filtra todos los laboratorios que lo ofrecen. El filtro GPS pide permiso al pulsar
«Usar mi ubicación»; usa distancia aproximada en línea recta y no guarda la posición del paciente.
Los laboratorios pueden fijar coordenadas desde su perfil, con GPS o geocodificando su dirección.
Para resolver direcciones también se requieren Maps JavaScript API y Geocoding API, además de
Maps Embed API. Deben estar habilitadas y autorizadas para la clave web de `.env.local`.

Cada paciente activo puede calificar de 1 a 5 estrellas y actualizar su voto. No existen comentarios.
Las reglas impiden votos de doctores o laboratorios, votos fuera del rango y alteraciones de los totales.
Los enlaces «Cómo llegar» abren Google Maps en auto o a pie; Google muestra la ruta y el tiempo real
estimado. La aplicación no calcula ni inventa esos tiempos. Estos enlaces funcionan sin API key.

Sitio de Hosting configurado: `home-doctor-bolivia`. Dirección: https://home-doctor-bolivia.web.app

### Informes de laboratorio

El portal del laboratorio incluye «Informes y resultados» e «Intervalos de referencia».
Se puede rellenar una tabla de pruebas o adjuntar un PDF (máximo 5 MB y 100 páginas,
sin contraseña). La descarga agrega cabecera granate, logo y marca de agua de Home Doctor,
fondo blanco, texto negro y observaciones generales. El formato generado no lleva firma;
un PDF adjunto conserva el contenido de su original.

El laboratorio introduce manualmente la identificación, nacimiento y sexo del paciente,
el responsable del análisis, resultados y observaciones. La identidad del laboratorio y la
fecha son automáticas. Un correo de cuenta de paciente existente vincula la entrega con
«Resultados de laboratorio» del paciente; sin correo, el laboratorio puede descargarlo
para entregarlo por su cuenta. La cuenta destinataria no cambia al editar el informe.

Los intervalos **no son valores clínicos universales precargados**. El responsable configura
y valida cada combinación de prueba, unidad, método/equipo, muestra, sexo y contexto/población,
con su fuente y versión. La edad usa días, meses o años completos: mínimo incluido, máximo
excluido. Un único intervalo coincidente se asigna automáticamente; las superposiciones bloquean
la emisión. Si no hay referencia aplicable, el emisor debe declararlo expresamente y el PDF
indica «No establecido / no aplica». Los informes conservan una copia del intervalo aplicado.

Los PDF originales se cifran antes de subirse a Cloudinary; sus claves permanecen en el
documento privado de Firestore. Solo el laboratorio emisor habilitado puede escribir; el
paciente destinatario solo lee/descarga. Administradores y terceros no acceden a estos informes.
La aprobación de una membresía no acredita habilitación sanitaria: no se imprime ninguna
afirmación de acreditación no documentada.

Validación: `npm test`, `npm run test:reglas`, `node tests/interfaz-laboratorios.mjs` y
`node tests/pdf-laboratorio.mjs` (ejemplos sintéticos de PDF, sin datos clínicos reales).
