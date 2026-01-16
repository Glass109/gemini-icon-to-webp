# CASAFIX-ICON-PROCESSOR(1) | User Commands

## NAME

gemini-icon-to-webp - Procesador de iconos que elimina fondos y convierte a WebP

## SYNOPSIS

`gemini-icon-to-webp` [`-i` dir] [`-o` dir] [`-t` dir] [`-q` number] [`-k`] [`-f`] [`-y`]

## DESCRIPTION

gemini-icon-to-webp es una herramienta de procesamiento de imagenes que combina dos operaciones:
eliminacion de fondo mediante aprendizaje automatico y conversion al formato WebP.

El proceso consiste en:
1. Leer imagenes del directorio de entrada (PNG, JPG, JPEG, WebP)
2. Eliminar el fondo utilizando @imgly/background-removal-node
3. Convertir el resultado transparente al formato WebP con calidad especificable
4. Guardar el resultado en el directorio de salida

La herramienta soporta formatos de entrada: PNG, JPG, JPEG, WebP.
El formato de salida es WebP con transparencia.

## OPTIONS

`-i, --input <dir>`
    Directorio que contiene las imagenes originales. Por defecto: ./input

`-o, --output <dir>`
    Directorio donde se guardaran los archivos WebP finales. Por defecto: ./output

`-t, --temp <dir>`
    Directorio temporal para archivos PNG intermedios transparentes. Por defecto: ./temp_transparent

`-q, --quality <number>`
    Calidad de compresion WebP, rango 0-100. Por defecto: 75. Valores mas altos generan archivos de mayor calidad y mayor tamano.

`-k, --keep`
    Mantiene los archivos PNG intermedios transparentes en el directorio temporal. Por defecto se eliminan.

`-f, --force`
    Sobreescribe archivos existentes sin preguntar. Sin esta opcion, se pregunta al usuario cuando un archivo de salida ya existe.

`-y, --yes`
    Omite las preguntas de configuracion inicial y utiliza los valores por defecto o especificados en opciones de linea de comandos.

## INTERACTIVE MODE

Cuando no se especifica la opcion `-y`, la herramienta iniciara un modo interactivo que solicitara:

- Directorio de imagenes originales (por defecto: ./input)
- Directorio de salida WebP (por defecto: ./output)
- Calidad de WebP (0-100, por defecto: 75)
- Mantener archivos PNG intermedios (por defecto: no)

## EXIT STATUS

0   Proceso completado exitosamente
1   Error fatal o interrupcion por el usuario

## DIRECTORY STRUCTURE

El programa espera o crea la siguiente estructura de directorios:

```
./input/           Directorio de imagenes originales
./output/          Directorio de archivos WebP finales
./temp_transparent/ Directorio temporal para PNG transparentes (se elimina al terminar)
```

## REQUIREMENTS

- Node.js 18 o superior
- Dependencias de npm especificadas en package.json

## INSTALLATION

Instalar dependencias:

```bash
npm install
```

## USAGE EXAMPLES

Procesar imagenes con valores por defecto:

```bash
node index.js
```

Procesar imagenes con directorios personalizados:

```bash
node index.js -i ./imagenes -o ./salida
```

Procesar con alta calidad y mantener PNG intermedios:

```bash
node index.js -q 90 -k
```

Proceso automatico sin preguntas:

```bash
node index.js -y -f
```

## FILES

package.json
    Configuracion del proyecto y dependencias

index.js
    Programa principal

remove_bg.py
    Script alternativo en Python para eliminacion de fondo (usa rembg)

convert_to_webp.sh
    Script de bash para conversion PNG a WebP usando cwebp

## SEE ALSO

sharp(1) - Procesamiento de imagenes de alta velocidad
cwebp(1) - Codificador WebP
rembg(1) - Herramienta de remocion de fondo

## BUGS

La herramienta requiere modelos de aprendizaje automatico que se descargan durante la primera ejecucion.
El procesamiento es computacionalmente intensivo y requiere memoria suficiente para los modelos de IA.

## AUTHOR

Raúl Dondé - Procesador de iconos v1.0

## LICENSE

Consultar el archivo LICENSE para informacion sobre licencia.
