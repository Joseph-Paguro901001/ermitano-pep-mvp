# Ermitaño Pep — Panel MVP

Panel estratégico con objetivos, Gantt, evidencias y calendario de publicaciones. El equipo puede usar el panel sin cuentas de GitHub.

## Preparar el despliegue en Vercel

1. Importa el repositorio en Vercel. El proyecto usa el HTML de la raíz y la función `api/avance.js`; no requiere un proceso de compilación.
2. En la configuración del proyecto en Vercel, crea la variable de entorno **`GITHUB_CONTENT_TOKEN`** para el entorno donde se desplegará. Su valor debe ser un token nuevo y limitado a este repositorio, con permiso de lectura y escritura de contenidos. Configúralo directamente en Vercel, sin colocarlo en archivos ni compartirlo en chats.
3. Despliega o vuelve a desplegar después de configurar la variable. Sin ella, el panel abrirá, pero el avance compartido no estará disponible.
4. Abre la URL desplegada y ve a **Avance compartido del equipo**. Si existe información compartida, cárgala antes de editar. Los cambios se guardan automáticamente unos segundos después de editar; también puedes pulsar **Guardar avance del equipo**. Espera el mensaje de confirmación antes de cerrar la página.

Si otro integrante guardó desde la última carga, el panel detecta el conflicto y no sobrescribe su trabajo. Exporta el avance local y coordina la revisión antes de cargar la versión compartida. No hay fusión automática ni importación del JSON exportado.

## Datos y acceso

**El repositorio es público y la edición está abierta:** cualquier persona que pueda acceder a la aplicación desplegada podrá modificar el avance. Las tareas, publicaciones, notas, enlaces, evidencias y su historial son públicos. No incluyas información privada. Esta versión no identifica usuarios ni impide cambios maliciosos. Restringir la aplicación a un equipo requiere añadir autenticación y control de acceso antes de su uso público.

La información compartida se guarda en `datos/avance-equipo.json` y las imágenes se dividen en partes dentro de `datos/imagenes/`. La creación de commits solo con cambios en `datos/` está configurada para omitir compilaciones innecesarias en Vercel. Las imágenes grandes y su historial aumentan el tamaño del repositorio; para archivos pesados o frecuentes se recomienda enlazar almacenamiento externo.

Las ediciones también quedan en el navegador del usuario. Abrir directamente `index.html` permite consultar y editar localmente, pero la conexión compartida necesita la aplicación desplegada. Los datos previos guardados en un archivo local no se trasladan automáticamente al dominio de Vercel.

## Pruebas

Con Node.js instalado ejecuta `node --test test/avance.test.js`. Estas pruebas usan un servicio GitHub simulado y no escriben en el repositorio remoto.
