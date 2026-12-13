-- Guía de repuestos de monitor de signos vitales (ES).
-- Fuente: src/data/conocimiento-borradores/repuestos-accesorios-monitor-signos-vitales.md
-- Versionada y NO aplicada en producción. La build publica el .md con publicado: si
-- mientras la fila no exista en articulos.

INSERT INTO articulos (slug, titulo_es, titulo_en, cuerpo_es, cuerpo_en, publicado, autor_tipo, cluster_id, tags)
SELECT nuevo.slug, nuevo.titulo_es, nuevo.titulo_en, nuevo.cuerpo_es, nuevo.cuerpo_en, true, 'ime', tc.id, nuevo.tags
FROM (
  VALUES (
    $ime_art$repuestos-accesorios-monitor-signos-vitales$ime_art$,
    $ime_art$Repuestos y accesorios para monitor de signos vitales: cómo identificar el que necesita$ime_art$,
    $ime_art$Spare parts and accessories for a vital signs monitor$ime_art$,
    $ime_art$# Repuestos y accesorios para monitor de signos vitales: cómo identificar el que necesita

Un monitor de signos vitales depende de piezas que se gastan con el uso: cables, sensores, brazaletes, sondas y baterías. Esta guía explica cuáles son esas partes, cómo encontrar el número de parte correcto y cómo cotizarlas con I-ME. El listado completo, con filtros por marca y tipo, está en [repuestos de equipos biomédicos](/es/repuestos-equipos-biomedicos/).

Esta página es informativa. No sustituye el manual del fabricante ni la revisión del equipo por personal técnico. No es un instructivo clínico.

## Partes de un monitor de signos vitales y cuáles se reemplazan

Un monitor de paciente reúne una unidad principal (pantalla, placas, fuente y carcasa) y unos accesorios que se conectan al paciente. Los accesorios y la batería son las piezas que más se reemplazan. Las partes internas se cambian cuando una revisión técnica lo indica.

### Accesorios de paciente: cables ECG, sensores SpO2, brazaletes NIBP y sondas de temperatura

- **Cable ECG:** lleva la señal de los electrodos al monitor. Cambian el número de derivaciones y el tipo de conector según la marca y el modelo.
- **Sensor SpO2:** el sensor de oximetría de pulso. Hay versiones de dedo para adulto y otras para pacientes pediátricos o neonatales, y el conector depende del fabricante.
- **Brazalete NIBP:** el manguito para la medición no invasiva de la presión arterial. Su talla y su conector deben corresponder al monitor.
- **Sonda de temperatura:** se elige según el tipo de medición y el conector del equipo.

### Energía: baterías

La batería permite trasladar el monitor y lo mantiene encendido durante cortes de energía. Se identifica por la marca del equipo y el número de parte de la etiqueta. El voltaje o el tamaño del paquete no bastan para saber si es la correcta.

### Módulos y partes internas: módulo NIBP, placas, pantallas y carcasas

Algunas fallas requieren cambiar un módulo o una parte interna, como el módulo NIBP, una placa electrónica, la pantalla o la carcasa. Estas piezas se piden con la marca, el modelo y el número de parte, y su instalación corresponde a personal técnico.

### Medición de gases: trampa de agua y línea de muestreo

En los equipos con medición de gases, la trampa de agua y la línea de muestreo son consumibles de reemplazo. El catálogo incluye referencias Dräger.

### Monitores fetales: transductores toco y de ultrasonido

Los monitores fetales usan transductores toco y de ultrasonido que también se reemplazan. El catálogo incluye referencias Philips y Edan.

## Cómo identificar el número de parte correcto

1. **Anote la marca y el modelo del monitor.** Aparecen en la etiqueta trasera o en el menú de información del equipo.
2. **Busque el número de parte en la pieza que va a reemplazar.** Suele estar impreso en el conector, en el cable o en la etiqueta de la batería.
3. **Compárelo con la ficha.** En [repuestos de equipos biomédicos](/es/repuestos-equipos-biomedicos/) puede filtrar por marca y por tipo o buscar el número de parte.
4. **Si no encuentra el número,** envíe una foto de la etiqueta del equipo y de la pieza por WhatsApp al +57 313 724 7353 o por el [formulario de contacto](/es/contacto/).

I-ME describe estas referencias como compatibles con el equipo que indica cada ficha. No las presenta como piezas del fabricante del equipo ni como equivalentes certificados.

## Sensores SpO2 por marca: Mindray, Philips, Edan y GE

El catálogo tiene sensores SpO2 con referencia de las marcas Mindray (0010-20-42710 y 512F-30-28265), Philips (M1191BL), Edan (SH1) y GE (TS-F-D). La marca indica la compatibilidad: el conector y la tecnología de oximetría cambian de un fabricante a otro, así que confirme el número de parte antes de pedir.

## Cables ECG y brazaletes NIBP

Hay cables ECG con referencias Mindray, Biolight, Philips y Edan, y brazaletes NIBP con referencias Biolight y Philips (M4554B, M4556B y M4557B). En el cable, verifique el número de derivaciones y el conector. En el brazalete, verifique la talla y el conector.

## Baterías para monitor de signos vitales

El catálogo incluye baterías con referencias Mindray, Biolight, Edan, GE y Medcaptain. Compare la marca, el modelo del equipo y el número de parte de la etiqueta con la ficha. Si no coinciden, envíe la foto de la etiqueta para cotizar.

## Precio y plazo de entrega

Las fichas con precio muestran el valor en pesos colombianos con IVA incluido. El plazo de entrega queda **sujeto a disponibilidad tras el pedido**. Si una ficha no tiene precio, la referencia está en **disponibilidad bajo cotización**.

## Referencias destacadas del catálogo

<!-- tabla-repuestos-monitor -->

## Preguntas frecuentes

### ¿Qué partes de un monitor de signos vitales se reemplazan más?

Los accesorios que se conectan al paciente (cables ECG, sensores SpO2, brazaletes NIBP y sondas de temperatura) y la batería. Las partes internas, como el módulo NIBP o una placa, se cambian cuando una revisión técnica lo indica.

### ¿Cómo sé qué sensor SpO2 necesito?

Por la marca y el modelo del monitor y por el número de parte del sensor actual. El conector cambia de un fabricante a otro. Si no tiene el número, envíe una foto del conector y de la etiqueta del equipo.

### ¿Venden accesorios para monitores Mindray, Philips, Edan, Biolight y GE?

Sí. El catálogo tiene referencias para esas marcas, y también para Dräger y Medcaptain. Cada ficha indica la marca de referencia y, cuando se conoce, el modelo de equipo.

### ¿Cuánto cuesta un repuesto para monitor de signos vitales?

Depende de la referencia. Las fichas con precio lo muestran en pesos, con IVA incluido. Las que no tienen precio están en disponibilidad bajo cotización.

### ¿Cuánto tarda la entrega?

El plazo de entrega queda sujeto a disponibilidad tras el pedido. Se confirma al cotizar la referencia.

### ¿Las piezas son originales del fabricante del equipo?

I-ME las describe como compatibles con el equipo que indica cada ficha. No las presenta como piezas del fabricante del equipo ni como equivalentes certificados. Verifique el número de parte antes de comprar.

### ¿Qué garantía tienen?

Esta página no publica un plazo de garantía para los repuestos. Si una referencia incluye garantía, el plazo y el alcance quedan por escrito en la cotización.

### ¿Atienden fuera de Medellín?

I-ME tiene sede en CR 43 A 1 50, Medellín, y atiende instituciones en Colombia. El destino se indica al cotizar.

## Cotice su repuesto

Envíe la marca, el modelo y el número de parte, o una foto de la etiqueta:

- WhatsApp: +57 313 724 7353
- Correo: info@i-me.com.co
- [Formulario de contacto](/es/contacto/)
- Catálogo completo: [repuestos de equipos biomédicos](/es/repuestos-equipos-biomedicos/)
- [Monitores de signos vitales](/es/familias/monitores/)
- [Monitores Biolight para UCI](/es/monitores-biolight-uci/)
- [Dotación de monitoreo para UCI](/es/dotacion-monitoreo-uci/)
- [Insumos y accesorios](/es/familias/insumos-accesorios/)$ime_art$,
    $ime_art$$ime_art$,
    ARRAY['repuestos','monitores','cotizacion']::text[]
  )
) AS nuevo(slug, titulo_es, titulo_en, cuerpo_es, cuerpo_en, tags)
JOIN topic_clusters tc ON tc.slug = 'monitoreo-uci'
ON CONFLICT (slug) DO UPDATE SET
  titulo_es = EXCLUDED.titulo_es,
  cuerpo_es = EXCLUDED.cuerpo_es,
  publicado = true,
  cluster_id = EXCLUDED.cluster_id,
  tags = EXCLUDED.tags,
  updated_at = now();
