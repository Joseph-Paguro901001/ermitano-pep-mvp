# Ermitaño Pep — Panel MVP

Panel estratégico para organizar el lanzamiento de contenido en redes sociales. Incluye objetivos, gestión de tareas con Gantt, evidencias y calendario editorial.

## Uso

Abre `index.html` en un navegador moderno. El panel es autónomo y no necesita instalación para mostrar su contenido.

Las tareas, publicaciones e imágenes se guardan en el navegador y dispositivo utilizado; no se sincronizan entre equipos ni usuarios. El almacenamiento al abrir archivos locales depende del navegador. **Exportar avance** descarga una copia JSON; el panel no incluye importación de esa copia.

Al alojar la página en un servidor o cambiar de navegador, los datos guardados localmente no se trasladan automáticamente. Una versión compartida necesitará almacenamiento en servidor y controles de acceso.

## Trabajo compartido en GitHub

La sección **Avance del equipo** permite cargar y guardar manualmente los datos en `datos/avance-equipo.json`, en la rama `main`. Cada integrante necesita acceso de escritura al repositorio y un token personal de GitHub con permiso de lectura y escritura de contenido para este repositorio. El token se mantiene solo en la memoria de la página hasta cerrarla o desconectarse; no se guarda en el proyecto.

1. Abre el panel actualizado y conecta tu cuenta con tu token personal.
2. Si ya existe un avance compartido, pulsa **Cargar avance del equipo** antes de editar. Esta operación reemplaza el avance local de este navegador.
3. Trabaja en las tareas o publicaciones y pulsa **Guardar avance en GitHub**. Los cambios no se envían automáticamente.
4. Si otra persona guardó desde la última carga, se bloquea el guardado para evitar sobrescribir su trabajo. Exporta tu avance local para conservarlo y coordina la revisión con el equipo antes de cargar la versión compartida. La aplicación no fusiona los cambios ni importa el JSON exportado automáticamente.

El archivo compartido incluye tareas, notas, publicaciones, enlaces y evidencias; el contenido y su historial serán públicos. No subas información privada. El archivo compartido admite hasta 50 MB en total; para materiales grandes conviene guardar enlaces.
