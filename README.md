**Inicio rápido.** Abre dos ventanas de VS Code. Pega el bloque A en el backend, comprueba el catálogo y pega el bloque B en el frontend. Deja ambas terminales abiertas. Si ya estás en la carpeta del backend y ves `PS ...>` después de un error, puedes ir directo al bloque A.

Esta guía prepara una demostración local con datos ficticios. Usa una base H2 separada en `data/ensayo` para conservar las compras entre reinicios sin tocar la base habitual `data/veterinaria`. Las claves de ejemplo son públicas. Úsalas solo en este ensayo local. El servidor queda limitado al propio PC.

Si aún no tienes los proyectos, abre cada enlace de arriba, elige **Code → Download ZIP** y extrae cada archivo en una carpeta distinta. El frontend y el backend se ejecutan por separado.

## 1. Abrir los proyectos extraídos

1. Abre VS Code. En **Archivo → Abrir carpeta** elige `Veterinaria-San-Marcos-Final-Backend-main`. Si hay una carpeta dentro de otra, entra hasta que veas `pom.xml`, `mvnw.cmd`, `.mvn` y `src`. Selecciona esa carpeta completa.
2. Selecciona **Terminal → Nueva terminal**. Debe aparecer `PS` antes de la ruta. Si aparece CMD o Git Bash, pulsa la flecha junto al signo **+** de la terminal y elige **PowerShell**.
3. Presiona **Ctrl + Mayús + N** para abrir otra ventana de VS Code. Repite **Archivo → Abrir carpeta** con `Veterinaria-San-Marcos-Final-Frontend-main`. Debes ver `package.json`, `package-lock.json` y `src`.
4. Abre **Terminal → Nueva terminal** también en esa ventana. Vuelve a la ventana del backend. Pega los comandos en la terminal, debajo del editor. Si VS Code pregunta por varias líneas, revisa el bloque y acepta pegarlo completo. Presiona Enter si queda pendiente.

**Antes de la clase** comprueba que el equipo tenga [JDK 21](https://adoptium.net/temurin/releases/?version=21), [Node.js 24 LTS con npm](https://nodejs.org/en/download) e internet para la primera descarga. En PowerShell puedes comprobarlo con `java -version`, `javac -version`, `node -v` y `npm.cmd -v`. El proyecto incluye Maven Wrapper y arranca H2 automáticamente. Usa una carpeta local donde puedas escribir.

## 2. Bloque A · Backend

Copia el bloque entero en la terminal que contiene `mvnw.cmd`. Configura las variables y ejecuta Maven en la misma sesión. Ejecutar solo la última orden en una terminal nueva deja las variables sin configurar.

```powershell
& {
    if (!(Test-Path .\mvnw.cmd) -or !(Test-Path .\pom.xml)) { throw 'Abre la carpeta del backend que contiene mvnw.cmd y pom.xml.' }
    if (!(Get-Command javac.exe -ErrorAction SilentlyContinue)) { throw 'No se encuentra javac. Revisa el JDK 21 y vuelve a abrir VS Code.' }
    javac -version
    $env:SERVER_ADDRESS = '127.0.0.1'
    $env:SERVER_PORT = '8080'
    $env:SPRING_DATASOURCE_URL = 'jdbc:h2:file:./data/ensayo'
    $env:DB_USERNAME = 'sa'
    $env:DB_PASSWORD = 'EnsayoH2Local26'
    $env:ADMIN_PASSWORD = 'AdminLocal26'
    $env:CLIENTE_PASSWORD = 'ClienteLocal26'
    if (!$env:JWT_SECRET -or $env:JWT_SECRET.Length -lt 32) {
        $env:JWT_SECRET = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
    }
    $log = Join-Path $env:TEMP 'veterinaria-inicio.log'
    .\mvnw.cmd spring-boot:run 2>&1 | Tee-Object -FilePath $log
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Revisa la causa en $log"
        Select-String -Path $log -Pattern 'Caused by:|APPLICATION FAILED|Description:|Port .*in use|Could not resolve|requires Java' -Context 0,2 | Select-Object -Last 5
    }
}
```

**Señal de éxito.** Espera a que aparezca `Started DemoApplication` y la terminal siga ocupada. La primera vez puede tardar mientras descarga dependencias. Abre el [catálogo JSON](http://localhost:8080/api/v1/productos). Si ves productos con códigos como VA001, pasa al bloque B. Deja abierta también la [documentación Swagger](http://localhost:8080/swagger-ui/index.html).

Si aparece `BUILD FAILURE` y vuelve `PS ...>`, revisa el diagnóstico del final antes de seguir. El código de salida 1 solo indica que el proceso terminó con error. El registro se guarda en la carpeta temporal del PC. Evita compartir claves o tokens al pedir ayuda.

## 3. Bloque B · Frontend

En la segunda ventana, la de `package.json`, pega el bloque completo. Comprueba primero que el backend responda. Luego instala las dependencias del archivo de bloqueo y levanta Vite. Si ya tenías Vite abierto en esa ventana, detén ese proceso con Ctrl + C antes de repetir el bloque.

```powershell
& {
    if (!(Test-Path .\package-lock.json) -or !(Test-Path .\package.json)) { throw 'Abre la carpeta del frontend que contiene package.json y package-lock.json.' }
    if (!(Get-Command npm.cmd -ErrorAction SilentlyContinue)) { throw 'Falta npm. Revisa Node.js 24 y reinicia VS Code.' }
    node -v
    npm.cmd -v
    $env:VITE_API_URL = 'http://localhost:8080'
    $productos = Invoke-RestMethod "$env:VITE_API_URL/api/v1/productos" -TimeoutSec 15 -ErrorAction Stop
    Write-Host "API disponible. Productos recibidos: $(@($productos).Count)"
    npm.cmd ci
    if ($LASTEXITCODE -ne 0) { throw 'Fallo npm ci. Revisa el primer mensaje npm error.' }
    npm.cmd run dev -- --port 5173 --strictPort --open
}
```

Cuando aparezca `Local`, abre [la tienda](http://localhost:5173) si no se abrió sola. Usa `localhost` para que coincida con los orígenes permitidos por el backend.

| Cuenta de ensayo | Usuario | Contraseña inicial |
|---|---|---|
| Cliente | `cliente` | `ClienteLocal26` |
| Administración | `admin` | `AdminLocal26` |

La clave de H2 es para la conexión de Spring Boot. En el formulario usa las cuentas de la tabla. Se crean solo cuando la base de ensayo no tiene usuarios. El JWT se genera en el servidor y su clave de firma se configura en el bloque A. Si vuelves a abrir PowerShell, inicia sesión nuevamente.

## 4. Presentar la aplicación

En [Swagger](http://localhost:8080/swagger-ui/index.html), despliega **Productos y compras** y ejecuta la consulta pública de la tabla. Compara el precio y el stock de VA001 en el JSON con la tienda. Para mostrar la persistencia, vuelve a abrir Mis compras después de reiniciar con el bloque A en la misma carpeta. La consola web de H2 está deshabilitada en la configuración original.

| Orden | Qué mostrar | Qué comprobar |
|---|---|---|
| 1. Visitante | Abre el catálogo y filtra por categoría. | Se pueden consultar productos y ofertas sin iniciar sesión. |
| 2. API | En Swagger abre `GET /api/v1/productos`, pulsa **Try it out** y luego **Execute**. | Respuesta 200 y productos en JSON. |
| 3. Cliente | Entra en [Login](http://localhost:5173/login) con `cliente` y la clave de cliente. Recarga la página. | React consulta `GET /api/v1/sesion` para validar la sesión guardada. |
| 4. Compra | Agrega una unidad de VA001, elige despacho, completa los campos solicitados y confirma. | Revisa el total y el identificador del comprobante en [Mis compras](http://localhost:5173/mis-compras). |
| 5. Administrador | Abre una ventana de incógnito con Ctrl + Mayús + N. Entra en la tienda con `admin` y abre [Administración](http://localhost:5173/admin). | En Compras busca el mismo identificador y total. Muestra Usuarios y Productos. |
| 6. Permisos y ofertas | Crea una cuenta de prueba y desactívala. Edita el descuento de un producto y vuelve a dejar su valor original. | Al fijar el descuento en 0 %, el producto deja de estar en oferta. Recarga el catálogo para comprobarlo. |

**Ejemplo con los datos iniciales de VA001.** La vacuna cuesta $12.000. Con 15 % de descuento queda en $10.200. El despacho suma $2.990 y el total es **$13.190**. Una unidad reduce el stock inicial de 48 a 47. Si ya ensayaron una compra, usen las cifras actuales.

Para explicar el doble envío, muestra la prueba `compraValidaPrecioStockReintentosYPrivacidad` en `DemoApplicationTests.java`. Reutiliza el mismo UUID y verifica que se conserve un solo comprobante y un solo descuento de stock. Crear un pedido nuevo puede generar otro UUID.

## 5. Ejecutar pruebas y comprobar la compilación

Deja los dos servidores abiertos. Abre otra ventana de PowerShell desde la carpeta que corresponda, igual que en el paso 1.

**En el backend**

```powershell
.\mvnw.cmd test
```

Busca `BUILD SUCCESS`, 6 pruebas y cero errores o fallos. Las pruebas usan H2 en memoria y credenciales propias.

**En el frontend**, después de instalar con `npm.cmd ci`, ejecuta cada comando por separado.

```powershell
npm.cmd run test:run
npm.cmd run lint
npm.cmd run build
npm.cmd run test:coverage
```

- `test:run` ejecuta las 26 pruebas de Vitest una vez.
- `lint` revisa el código con ESLint.
- `build` comprueba la compilación y genera `dist/`.
- `test:coverage` vuelve a ejecutar las pruebas y genera el informe de cobertura. Para abrirlo usa `Start-Process .\coverage\index.html`.

La configuración de cobertura de `vite.config.js` incluye `Productos.jsx`, `ProductoCard.jsx` y `Catalogo.jsx`. El porcentaje corresponde a esos tres archivos. El proyecto utiliza Vitest. La pauta menciona Jasmine y Karma.

## 6. Resolver problemas frecuentes

Si usaste el bloque A y se cerró el backend, pega esto en su terminal para recuperar las últimas causas.

```powershell
Select-String -Path "$env:TEMP\veterinaria-inicio.log" -Pattern 'Caused by:|Description:|APPLICATION FAILED|Could not resolve|Port .*in use' -Context 0,3 | Select-Object -Last 5
```

Si aparece una variable sin resolver como `JWT_SECRET` o `DB_PASSWORD`, vuelve a pegar todo el bloque A en la misma terminal. Si aparece `release version 21 not supported`, comprueba la versión que usa Maven con `.\mvnw.cmd -v`.

| Síntoma | Qué revisar |
|---|---|
| PowerShell no encuentra `mvnw.cmd` o `package.json` | Ejecuta `Get-Location` y `Get-ChildItem`. Vuelve a abrir PowerShell dentro de la carpeta que contiene el archivo esperado. |
| Java no aparece o Maven usa otra versión | Ejecuta `java -version`, `javac -version` y `.\mvnw.cmd -v`. Comprueba que Maven use el JDK 21. |
| Falla la descarga de dependencias | Comprueba el acceso a Maven Central y al registro de npm. Repite el comando que falló cuando tengas conexión. |
| Puerto 8080 o 5173 ocupado | Busca la ventana de la ejecución anterior y usa Ctrl + C si corresponde a este proyecto. Si Vite sigue ocupado, prueba `npm.cmd run dev -- --port 5174 --strictPort` y abre [localhost:5174](http://localhost:5174). El backend admite ese origen. |
| Error de clave de H2 | Confirma que usaste el bloque A completo y la misma clave con que se creó la base de ensayo. Si H2 indica que está en uso, revisa si ya hay otro backend ejecutándose. Conserva la carpeta `data/`. |
| Abre la tienda pero no carga el catálogo | Prueba primero el enlace JSON del paso 2. Comprueba que la API siga activa y que uses `localhost` en el navegador. |
| No funciona el login | Usa `admin` o `cliente` y la clave de la primera inicialización. Si reiniciaste con otra clave JWT, vuelve a iniciar sesión. |
| La compra responde 409 | Revisa el mensaje del servidor. Actualiza el catálogo y verifica si cambió el precio o falta stock. |

## 7. Detener y volver a iniciar

Pulsa **Ctrl + C** en cada servidor. Si PowerShell solicita confirmar el cierre del proceso, confirma. Cierra sesión y las ventanas al terminar en un PC compartido.

Con las mismas ventanas abiertas puedes repetir el bloque A y, si ya instalaste las dependencias, ejecutar en el frontend únicamente `npm.cmd run dev -- --port 5173 --strictPort --open`. Si cerraste VS Code, repite los pasos 1 a 3. H2 conserva los cambios en la misma carpeta. Para ensayar con datos iniciales en otro PC, usa los ZIP originales.

## Documentación y presentación

- [Presentación del examen final](docs/Veterinaria-San-Marcos-Examen-Final.pptx)
- [Especificación de requisitos](docs/ERS.pdf)
- [Manual de usuario](docs/Manual.pdf)
- [Referencia de la API](docs/API.pdf)
- [Contrato OpenAPI](docs/openapi.json)
- [Integración y pruebas](docs/Integracion.pdf)
- [Guía de defensa](docs/Defensa.pdf)
