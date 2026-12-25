# VALVERDE TV

## Probar en el ordenador
Abre `index.html`. Flechas, Enter (OK) y Escape (BACK).

## Instalar en el Samsung UE49MU6105
1. Instala Tizen Studio (o la extensión Tizen de Samsung) con "TV Extensions" y "Samsung Certificate Extension".
2. En la tele: Apps, teclea 12345, Developer mode ON, escribe la IP del ordenador y reinicia la tele.
3. Ordenador y tele en la misma red. En Device Manager añade la IP de la tele y conecta.
4. Certificate Manager: + > Samsung > TV. Inicia sesión con tu cuenta Samsung; el certificado debe incluir el DUID de tu tele. En Device Manager, "Permit to install applications" si aparece.
5. Crea un proyecto web de TV vacío, sustituye su contenido por estos archivos y pulsa Run As > Tizen Web Application.
   Por terminal, dentro de esta carpeta:
   `tizen package -t wgt -s TU_PERFIL -- .`
   `tizen install -n "VALVERDE TV.wgt" -t NOMBRE_TV`

## Mando
Izquierda/derecha: casas. Arriba/abajo: barrio. OK: entrar. BACK: cerrar panel o volver a la Plaza Mayor; en la plaza, salir.

## Límites
- No sustituye el menú APPS ni el inicio de Samsung: es una app más.
- Desde Netflix, YouTube, etc., el botón BACK lo controla esa app. Para volver, abre VALVERDE TV.
- No abre los ajustes del televisor; el Ayuntamiento son los ajustes del pueblo.
- Las apps se buscan por nombre entre las instaladas. Galería depende de que exista una app compatible.
- Sin anuncios ni rastreadores. La única petición propia es el tiempo (open-meteo.com).
- Gráficos originales dibujados por código, estilizados; no reproducen edificios concretos con exactitud.
